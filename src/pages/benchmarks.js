import React, {useEffect, useMemo, useState} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import styles from './benchmarks.module.css';
import {trackEvent} from '@site/src/telemetry';

// Hand-encoded 60-byte WebAssembly binary exporting: fib(n: i32) -> i32
const FIB_WASM_BYTES = [
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x06, 0x01, 0x60, 0x01, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x07, 0x01, 0x03, 0x66, 0x69, 0x62, 0x00, 0x00,
  0x0a, 0x1e, 0x01, 0x1c, 0x00,
  0x20, 0x00, 0x41, 0x02, 0x48, 0x04, 0x7f,
  0x20, 0x00, 0x05,
  0x20, 0x00, 0x41, 0x01, 0x6b, 0x10, 0x00,
  0x20, 0x00, 0x41, 0x02, 0x6b, 0x10, 0x00,
  0x6a, 0x0b, 0x0b,
];

const SANDBOX_TIMEOUT_MS = 30000;
const WORKER_URL = '/workers/benchmark-worker.js?v=5';

function runWasmSandboxWorker(n) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(WORKER_URL);
    const timer = window.setTimeout(() => {
      worker.terminate();
      reject(new Error(`Sandbox watchdog terminated execution after ${SANDBOX_TIMEOUT_MS / 1000} s.`));
    }, SANDBOX_TIMEOUT_MS);

    worker.onmessage = (e) => {
      window.clearTimeout(timer);
      worker.terminate();
      if (e.data && e.data.ok) {
        resolve(e.data);
      } else {
        reject(new Error((e.data && e.data.error) || 'Worker execution failed'));
      }
    };
    worker.onerror = (err) => {
      window.clearTimeout(timer);
      worker.terminate();
      reject(new Error(err.message || 'Worker execution failed'));
    };
    worker.postMessage({task: 'fib_wasm', n, wasmBytes: FIB_WASM_BYTES});
  });
}

function runPrimeWorker(worker, payload) {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error(`Parallel worker timed out after ${SANDBOX_TIMEOUT_MS / 1000} s.`));
    }, SANDBOX_TIMEOUT_MS);

    worker.onmessage = (e) => {
      window.clearTimeout(timer);
      if (e.data && e.data.ok) {
        resolve(e.data.count);
      } else {
        reject(new Error((e.data && e.data.error) || 'Parallel worker failed'));
      }
    };
    worker.onerror = (err) => {
      window.clearTimeout(timer);
      reject(new Error(err.message || 'Parallel worker failed'));
    };
    worker.postMessage({task: 'primes', ...payload});
  });
}

function waitWorkerReady(worker) {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('Worker failed to initialize')), 10000);
    worker.onmessage = () => {
      window.clearTimeout(timer);
      resolve();
    };
    worker.onerror = (err) => {
      window.clearTimeout(timer);
      reject(new Error(err.message || 'Worker failed to initialize'));
    };
    worker.postMessage({task: 'ping'});
  });
}

async function runParallelPrimeBenchmark(pool, limit, threads, seqPct) {
  // Reuse the pre-warmed worker pool so p=1 and p=N run on identically warm V8 isolates.
  // Executes seqPct% of odd candidates sequentially on worker 0 and the remaining (100 - seqPct)%
  // in parallel across `threads` workers so Amdahl's Law holds empirically.
  const active = pool.slice(0, threads);
  const t0 = performance.now();
  let seqCount = 0;
  if (seqPct > 0) {
    seqCount = await runPrimeWorker(active[0], {
      start: 3,
      end: limit,
      step: 2,
      mod: 100,
      modMin: 0,
      modMax: seqPct,
    });
  }
  let parCounts = [];
  if (seqPct < 100) {
    const tasks = active.map((w, i) =>
      runPrimeWorker(w, {
        start: 3 + 2 * i,
        end: limit,
        step: 2 * threads,
        mod: seqPct > 0 ? 100 : 0,
        modMin: seqPct,
        modMax: 100,
      }),
    );
    parCounts = await Promise.all(tasks);
  }
  const elapsedMs = performance.now() - t0;
  const totalPrimes =
    (limit >= 2 ? 1 : 0) + seqCount + parCounts.reduce((a, b) => a + b, 0);
  return {threads, elapsedMs, totalPrimes};
}

export default function BenchmarkPage() {
  const [fibN, setFibN] = useState(38);
  const [wasmRunning, setWasmRunning] = useState(false);
  const [wasmResult, setWasmResult] = useState(null);
  const [wasmError, setWasmError] = useState('');

  const [cores, setCores] = useState(4);
  const [detected, setDetected] = useState(false); // unknown until the page runs in the browser
  const [primeLimit, setPrimeLimit] = useState(2000000);
  const [seqFraction, setSeqFraction] = useState(10); // % sequential for Amdahl's Law
  const [hpcRunning, setHpcRunning] = useState(false);
  const [hpcRows, setHpcRows] = useState([]);
  const [hpcError, setHpcError] = useState('');

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) {
      setCores(Math.max(2, Math.min(16, navigator.hardwareConcurrency)));
      setDetected(true);
    }
  }, []);

  const threadCounts = useMemo(() => {
    const list = [1];
    let p = 2;
    while (p < cores) {
      list.push(p);
      p *= 2;
    }
    if (cores > 1 && !list.includes(cores)) list.push(cores);
    return list;
  }, [cores]);

  async function handleRunWasm() {
    trackEvent('benchmark_run', {kind: 'wasm', n: fibN});
    setWasmRunning(true);
    setWasmError('');
    try {
      const res = await runWasmSandboxWorker(fibN);
      setWasmResult({...res, n: fibN});
    } catch (err) {
      setWasmError(err.message);
    } finally {
      setWasmRunning(false);
    }
  }

  async function handleRunHpc() {
    trackEvent('benchmark_run', {kind: 'parallel'});
    setHpcRunning(true);
    setHpcError('');
    setHpcRows([]);
    const maxThreads = threadCounts[threadCounts.length - 1] || 1;
    const pool = Array.from({length: maxThreads}, () => new Worker(WORKER_URL));
    try {
      await Promise.all(pool.map((w) => waitWorkerReady(w)));
      // Warm up JIT across all workers in the pool before measuring p=1..N
      await Promise.all(
        pool.map((w) => runPrimeWorker(w, {start: 3, end: 100000, step: 2})),
      );
      const out = [];
      let baseMs = null;
      for (const p of threadCounts) {
        const res = await runParallelPrimeBenchmark(pool, primeLimit, p, seqFraction);
        if (baseMs === null) baseMs = res.elapsedMs;
        const speedup = baseMs / res.elapsedMs;
        const efficiency = (speedup / p) * 100;
        out.push({
          ...res,
          speedup,
          efficiency,
        });
        setHpcRows([...out]);
      }
    } catch (err) {
      setHpcError(err.message);
    } finally {
      for (const w of pool) w.terminate();
      setHpcRunning(false);
    }
  }

  const s = seqFraction / 100;

  return (
    <Layout
      title="Benchmarks"
      description="Run isolated WebAssembly vs. JavaScript benchmarks and multi-core parallel speedup tests directly in your browser.">
      <main className={styles.main}>
        <p className={styles.eyebrow}>Browser Sandbox · WebAssembly · Multi-Core HPC</p>
        <h1 className={styles.title}>Benchmarks</h1>
        <p className={styles.intro}>
          Measure real execution times right inside your browser using isolated{' '}
          <strong>Web Workers</strong> (no server load, 30-second watchdog timeout) and compare{' '}
          <strong>JavaScript vs. WebAssembly</strong> and <strong>multi-core speedup vs. Amdahl’s Law</strong>.
        </p>

        {/* ── Lab 1: Sandbox JS vs WebAssembly ───────────────────────────── */}
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <h2 className={styles.cardTitle}>1. Isolated Sandbox: JavaScript vs. WebAssembly (WASM)</h2>
              <p className={styles.cardHint}>
                Executes naive recursive <code>fib(n)</code> (exponential <code>O(φ<sup>n</sup>)</code> workload, up to <code>n = 46</code>, the largest Fibonacci number that fits in a signed 32-bit integer) inside an isolated same-origin Web Worker with a 30 s watchdog, comparing JavaScript against an embedded 60-byte <code>.wasm</code> binary.{' '}
                <Link to="/concepts/analysis-of-algorithms/measuring-efficiency">Chapter 4 →</Link>
              </p>
            </div>
          </div>

          <div className={styles.controls}>
            <label className={styles.label}>
              <span>
                Input <code>n</code>: <strong>{fibN}</strong> {fibN >= 45 ? '(very heavy — may approach 30s watchdog)' : ''}
              </span>
              <input
                type="range"
                min={28}
                max={46}
                value={fibN}
                onChange={(e) => setFibN(Number(e.target.value))}
                className={styles.slider}
              />
            </label>
            <button
              type="button"
              className={styles.primaryBtn}
              disabled={wasmRunning}
              onClick={handleRunWasm}>
              {wasmRunning ? 'Running in sandbox…' : '▶ Run JS vs. WASM'}
            </button>
          </div>

          {wasmError && <p className={styles.error} role="alert">{wasmError}</p>}

          {wasmResult && (
            <div className={styles.metricsGrid}>
              <div className={styles.metricBox}>
                <span className={styles.metricLabel}>Result fib({wasmResult.n})</span>
                <span className={styles.metricVal}>{wasmResult.wasmVal.toLocaleString('en-US')}</span>
                <span className={styles.metricSub}>
                  Verified identical: {wasmResult.jsVal === wasmResult.wasmVal ? '✓ Yes' : '✗ Mismatch'}
                </span>
              </div>
              <div className={styles.metricBox}>
                <span className={styles.metricLabel}>JavaScript (Worker)</span>
                <span className={styles.metricVal}>{wasmResult.jsMs.toFixed(1)} ms</span>
                <span className={styles.metricSub}>JIT-compiled V8 / SpiderMonkey</span>
              </div>
              <div className={styles.metricBox}>
                <span className={styles.metricLabel}>WebAssembly (.wasm)</span>
                <span className={styles.metricVal}>{wasmResult.wasmMs.toFixed(1)} ms</span>
                <span className={styles.metricSub}>Native 32-bit integer bytecode</span>
              </div>
              <div className={styles.metricBox}>
                <span className={styles.metricLabel}>WASM Speedup</span>
                <span className={styles.metricVal}>
                  {(wasmResult.jsMs / Math.max(0.01, wasmResult.wasmMs)).toFixed(2)}×
                </span>
                <span className={styles.metricSub}>Higher = faster WebAssembly</span>
              </div>
            </div>
          )}

          <details className={styles.explainer}>
            <summary>What do these concepts mean? (O(φⁿ), Web Worker sandbox, Watchdog, WASM)</summary>
            <ul className={styles.explainerList}>
              <li>
                <strong><code>O(φ<sup>n</sup>)</code> (exponential workload):</strong> <code>φ = (1 + √5) / 2 ≈ 1.618</code> is the <em>golden ratio</em>. Naive recursive Fibonacci recomputes the same subproblems over and over, so each increment of <code>n</code> multiplies the work by ~1.618× (going from <code>n = 35</code> to <code>n = 45</code> makes it ~123× slower).
              </li>
              <li>
                <strong>Isolated Web Worker (sandbox):</strong> a separate background thread loaded from a static same-origin script (<code>/workers/benchmark-worker.js</code>) with <em>no access to the DOM, cookies, or localStorage</em>, keeping the interface responsive while heavy computations run.
              </li>
              <li>
                <strong>Watchdog timeout (30 s):</strong> a safety timer on the main thread that forcefully kills (<code>worker.terminate()</code>) any execution exceeding 30 seconds so a runaway job can never freeze the browser.
              </li>
              <li>
                <strong>WebAssembly (<code>.wasm</code>):</strong> a compact binary instruction format (here just 60 bytes) compiled directly to native machine code by the browser without JavaScript’s dynamic-typing overhead.
              </li>
              <li>
                <strong>WASM Speedup (<code>T<sub>JS</sub> / T<sub>WASM</sub></code>):</strong> how many times faster WebAssembly ran than JavaScript on the exact same recursive algorithm (<code>&gt; 1.0×</code> means WASM is faster).
              </li>
            </ul>
          </details>
        </section>

        {/* ── Lab 2: Parallel Computing (HPC & Amdahl's Law) ─────────────── */}
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <h2 className={styles.cardTitle}>2. Multi-Core Parallelism (HPC) vs. Amdahl’s Law</h2>
              <p className={styles.cardHint}>
                Counts prime numbers up to <code>N</code> in parallel with one or more concurrent Web Workers{detected ? <> (up to <strong>{cores}</strong>, the logical CPU cores found on this device)</> : ' (as many as the logical CPU cores of this device)'} and compares empirical speedup <code>S(p)</code> and efficiency <code>E(p)</code> with Amdahl’s Law.{' '}
                <Link to="/concepts/parallel-algorithms/parallel-performance">Chapter 13 →</Link>
              </p>
            </div>
          </div>

          <div className={styles.controls}>
            <label className={styles.label}>
              <span>
                Upper bound <code>N</code>: <strong>{primeLimit.toLocaleString('en-US')}</strong>
              </span>
              <input
                type="range"
                min={500000}
                max={6000000}
                step={500000}
                value={primeLimit}
                onChange={(e) => setPrimeLimit(Number(e.target.value))}
                className={styles.slider}
              />
            </label>
            <label className={styles.label}>
              <span>
                Amdahl sequential fraction <code>s</code>: <strong>{seqFraction}%</strong> (max speedup:{' '}
                {seqFraction === 0 ? '∞' : `${(1 / s).toFixed(1)}×`})
              </span>
              <input
                type="range"
                min={0}
                max={50}
                step={5}
                value={seqFraction}
                onChange={(e) => setSeqFraction(Number(e.target.value))}
                className={styles.slider}
              />
            </label>
            <button
              type="button"
              className={styles.primaryBtn}
              disabled={hpcRunning}
              onClick={handleRunHpc}>
              {hpcRunning ? 'Benchmarking cores…' : `▶ Run Parallel Benchmark${detected ? ` (1..${cores} workers)` : ''}`}
            </button>
          </div>

          {hpcError && <p className={styles.error} role="alert">{hpcError}</p>}

          {hpcRows.length > 0 && (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">Workers (p)</th>
                    <th scope="col">Primes Found</th>
                    <th scope="col">Wall Time (ms)</th>
                    <th scope="col">Measured Speedup S(p)</th>
                    <th scope="col">Efficiency E(p)</th>
                    <th scope="col">Amdahl Theoretical (s={seqFraction}%)</th>
                  </tr>
                </thead>
                <tbody>
                  {hpcRows.map((row) => {
                    const amdahl = 1 / (s + (1 - s) / row.threads);
                    return (
                      <tr key={row.threads}>
                        <td><strong>{row.threads}</strong></td>
                        <td className={styles.mono}>{row.totalPrimes.toLocaleString('en-US')}</td>
                        <td className={styles.mono}>{row.elapsedMs.toFixed(1)} ms</td>
                        <td className={styles.mono}><strong>{row.speedup.toFixed(2)}×</strong></td>
                        <td className={styles.mono}>{row.efficiency.toFixed(1)}%</td>
                        <td className={styles.mono}>{amdahl.toFixed(2)}×</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <details className={styles.explainer}>
            <summary>What do these metrics mean? (Workers p, Speedup S(p), Efficiency E(p), Amdahl’s Law)</summary>
            <ul className={styles.explainerList}>
              <li>
                <strong>Workers (<code>p</code>):</strong> number of concurrent Web Workers running in parallel, each testing a disjoint sub-range of <code>[2..N]</code> across your CPU’s logical cores (<code>navigator.hardwareConcurrency</code>).
              </li>
              <li>
                <strong>Wall Time (<code>T(p)</code>):</strong> total elapsed time in milliseconds from launching all <code>p</code> workers until the slowest worker finishes.
              </li>
              <li>
                <strong>Measured Speedup <code>S(p) = T(1) / T(p)</code>:</strong> how many times faster <code>p</code> workers ran compared to 1 worker. Ideal linear scaling would be <code>S(p) = p</code> (e.g., 4× faster on 4 cores).
              </li>
              <li>
                <strong>Efficiency <code>E(p) = (S(p) / p) × 100%</code>:</strong> fraction of theoretical linear speedup actually achieved per core (100% = perfect scaling; lower values reflect worker startup, message-passing overhead, and the fact that larger numbers take longer to test for primality).
              </li>
              <li>
                <strong>Amdahl’s Law <code>S<sub>Amdahl</sub>(p) = 1 / (s + (1 − s) / p)</code>:</strong> theoretical ceiling on speedup when a fraction <code>s</code> of the program is strictly sequential. Even with infinite cores (<code>p → ∞</code>), speedup can never exceed <code>1 / s</code> (e.g., <code>s = 10%</code> caps speedup at <code>10×</code>).
              </li>
            </ul>
          </details>
        </section>
      </main>
    </Layout>
  );
}
