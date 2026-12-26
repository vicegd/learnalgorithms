import React, {useState} from 'react';
import clsx from 'clsx';
import Head from '@docusaurus/Head';
import Layout from '@theme/Layout';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './api-docs.module.css';

const API_BASE = 'https://api.learnalgorithms.dev';

const GROUPS = [
  {
    name: 'Public endpoints',
    endpoints: [
      {
        method: 'GET',
        path: '/health',
        summary: 'Liveness check',
        details: 'Returns 200 OK when the API container is healthy and ready to serve requests.',
        tryUrl: `${API_BASE}/health`,
        responses: ['200 OK — {"status":"ok"}'],
        example: `curl -i ${API_BASE}/health`,
      },
      {
        method: 'GET',
        path: '/popular',
        summary: 'Most read lessons of the last 7 days',
        details:
          'Computed from the site\'s own visit statistics (distinct daily visitors per lesson). The result is recalculated every 15 minutes at most, so it may be slightly out of date.',
        tryUrl: `${API_BASE}/popular`,
        responses: ['200 OK — {"pages":[{"page":"...","visits":42}]}'],
        example: `curl -i ${API_BASE}/popular`,
      },
      {
        method: 'GET',
        path: '/feedback/summary',
        summary: 'Aggregated helpfulness votes for one lesson',
        details: 'Query parameter: page (e.g. /concepts/sorting/quicksort). Rate-limited per IP.',
        tryUrl: `${API_BASE}/feedback/summary?page=/concepts/sorting/quicksort`,
        responses: [
          '200 OK — {"page":"...","helpful":10,"notHelpful":1}',
          '400 Bad Request — invalid page',
          '429 Too Many Requests',
        ],
        example: `curl -i "${API_BASE}/feedback/summary?page=/concepts/sorting/quicksort"`,
      },
      {
        method: 'POST',
        path: '/feedback',
        summary: 'Submit anonymous lesson feedback',
        auth: 'Origin: learnalgorithms.dev',
        details:
          'Stores a helpful/not-helpful vote with an optional comment (max 500 chars). client is a random number that the browser creates the first time it votes, and keeps: it only serves to count one vote per lesson and day (a second one updates the first). It is never stored on the server, and it is not the sessionId of the usage events, so that votes cannot be linked to the pages visited.',
        payload: `{
  "page": "/concepts/sorting/quicksort",
  "helpful": true,
  "comment": "The partition trace made it click!",
  "elapsed": 12000,
  "client": "11111111-1111-4111-8111-111111111111"
}`,
        responses: [
          '201 Created — stored',
          '200 OK — already voted today',
          '202 Accepted',
          '400 Bad Request',
          '403 Forbidden',
          '429 Too Many Requests',
        ],
      },
      {
        method: 'POST',
        path: '/events',
        summary: 'Record anonymous student/usage telemetry events',
        auth: 'Origin: learnalgorithms.dev',
        details:
          'Accepts a single event or a batch (max 20 events, 4 KB body). sessionId is a random number that the browser chooses for each tab, and forgets when the tab is closed: it only groups the events of a tab. Visitors are counted with another key, which the server computes from the IP and the browser, and which changes every day; the IP is not stored. Allowed eventType values: page_view, page_leave, lesson_complete, lesson_uncomplete, cheat_sheet_filter, cheat_sheet_compare, visualizer_interact, search, details_open, resource_click, web_vitals.',
        payload: `{
  "events": [
    {
      "sessionId": "11111111-1111-4111-8111-111111111111",
      "eventType": "page_leave",
      "page": "/concepts/sorting/quicksort",
      "durationMs": 45000,
      "scrollPct": 85
    }
  ]
}`,
        responses: ['201 Created — {"status":"stored","count":1}', '400 Bad Request', '403 Forbidden', '429 Too Many Requests'],
      },
      {
        method: 'POST',
        path: '/survey',
        summary: 'Submit anonymous course satisfaction survey (1–5)',
        auth: 'Origin: learnalgorithms.dev',
        details:
          'Requires the shared course code given in class (403 if it is wrong or the survey is closed). Records four 1–5 ratings (clarity, usefulness, tools, overall) plus an optional comment. client works as in /feedback: one response per browser and day, and a second one updates the first. No personal data or IPs stored.',
        payload: `{
  "code": "COURSE-CODE",
  "clarity": 5,
  "usefulness": 5,
  "tools": 4,
  "overall": 5,
  "comment": "The Cheat Sheet and Dependency Map are super useful.",
  "elapsed": 8000,
  "client": "11111111-1111-4111-8111-111111111111"
}`,
        responses: ['201 Created — {"status":"saved"}', '202 Accepted', '400 Bad Request', '403 Forbidden'],
      },
      {
        method: 'POST',
        path: '/run',
        summary: 'Run the Java code of a lesson block',
        auth: 'Origin: learnalgorithms.dev',
        details:
          'Puts the code (up to 20,000 characters) in the program that the site publishes for that block, and runs it in a new isolated container: gVisor, no network, 256 MB of memory and 15 seconds, including compilation. The code is neither stored nor logged. Python and JavaScript run in the browser and do not use this endpoint. Up to 120 runs per hour and IP.',
        payload: `{
  "block": "quicksort",
  "lang": "java",
  "code": "void quicksort(int[] a) { ... }"
}`,
        responses: [
          '200 OK — {"status":"ok","exitCode":0,"output":"...","truncated":false,"seconds":1.9}',
          '400 Bad Request — invalid block, language or code',
          '403 Forbidden',
          '404 Not Found — unknown block',
          '429 Too Many Requests',
          '503 Service Unavailable — runner busy or not available',
        ],
      },
      {
        method: 'POST',
        path: '/badges/sign',
        summary: 'Sign a progress badge, or a copy of the study data',
        auth: 'Origin: learnalgorithms.dev',
        details:
          'Receives the list of completed lessons, some counts and a digest of the rest, and returns their HMAC-SHA256 signature. Nothing is stored. The signature proves that the file has not been changed since, not that the lessons were really studied.',
        payload: `{ "payload": { ... } }`,
        responses: ['200 OK — {"algorithm":"HMAC-SHA256","signature":"..."}', '400 Bad Request', '403 Forbidden', '429 Too Many Requests', '503 Service Unavailable — signing disabled'],
      },
      {
        method: 'POST',
        path: '/badges/verify',
        summary: 'Check the signature of a badge or of a copy of the study data',
        auth: 'Origin: learnalgorithms.dev',
        details: 'Receives the data and the signature, and says whether its signature is valid. Nothing is stored.',
        payload: `{ "payload": { ... }, "signature": "..." }`,
        responses: ['200 OK — {"valid":true}', '400 Bad Request', '403 Forbidden', '429 Too Many Requests', '503 Service Unavailable — signing disabled'],
      },
      {
        method: 'POST',
        path: '/questions',
        summary: 'Ask an anonymous private question',
        auth: 'Origin: learnalgorithms.dev',
        details:
          'Stores a question (up to 2,000 characters) with no account, contact data or IP, and returns a one-time ticket. Only a SHA-256 hash of the ticket is stored. Questions are never sent to the external LLM.',
        payload: `{
  "page": "/concepts/sorting/quicksort",
  "question": "Why is the pivot swapped at the end of the partition?",
  "elapsed": 8000
}`,
        responses: ['201 Created — {"status":"saved","ticket":"K7Q4-MXP2-D9RT"}', '202 Accepted', '400 Bad Request', '403 Forbidden'],
      },
      {
        method: 'POST',
        path: '/questions/status',
        summary: 'Check the answers of your tickets',
        auth: 'Origin: learnalgorithms.dev',
        details: 'Up to 20 tickets, kept in the asker\'s browser. Returns the status (pending or answered) and the answer of the known ones.',
        payload: `{ "tickets": ["K7Q4-MXP2-D9RT"] }`,
        responses: ['200 OK — {"questions":[...]}', '400 Bad Request'],
      },
    ],
  },
  {
    name: 'Integrations & Webhooks',
    endpoints: [
      {
        method: 'POST',
        path: '/webhooks/github',
        summary: 'Receive GitHub issue events',
        auth: 'HMAC-SHA256',
        details:
          'Verifies X-Hub-Signature-256 in constant time using GITHUB_WEBHOOK_SECRET and stores issue events idempotently by X-GitHub-Delivery.',
        responses: ['200 OK — ping', '202 Accepted — ignored', '204 No Content — stored', '400 Bad Request', '401 Unauthorized'],
      },
    ],
  },
];

function EndpointCard({ep}) {
  const [loading, setLoading] = useState(false);
  const [liveOutput, setLiveOutput] = useState(null);

  async function runTry() {
    if (!ep.tryUrl || loading) return;
    setLoading(true);
    try {
      const resp = await fetch(ep.tryUrl, {mode: 'cors'});
      const text = await resp.text();
      let formatted = text;
      try {
        formatted = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        // Keep raw text
      }
      setLiveOutput(`HTTP ${resp.status}\n${formatted}`);
    } catch (err) {
      setLiveOutput(`Request failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <details className={styles.card}>
      <summary className={styles.summaryRow}>
        <span
          className={clsx(
            styles.method,
            ep.method === 'GET' ? styles.methodGet : styles.methodPost,
          )}>
          {ep.method}
        </span>
        <span className={styles.path}>{ep.path}</span>
        <span className={styles.desc}>{ep.summary}</span>
        {ep.auth && <span className={styles.authBadge}>{ep.auth}</span>}
      </summary>
      <div className={styles.cardBody}>
        <p>{ep.details}</p>

        {ep.payload && (
          <>
            <div className={styles.sectionLabel}>Example JSON Body</div>
            <pre className={styles.codeBlock}>{ep.payload}</pre>
          </>
        )}

        {ep.example && (
          <>
            <div className={styles.sectionLabel}>Example Request</div>
            <pre className={styles.codeBlock}>{ep.example}</pre>
          </>
        )}

        <div className={styles.sectionLabel}>Responses</div>
        <div className={styles.responses}>
          {ep.responses.map((r) => (
            <span key={r} className={styles.statusPill}>
              {r}
            </span>
          ))}
        </div>

        {ep.tryUrl && (
          <div className={styles.tryRow}>
            <button
              type="button"
              onClick={runTry}
              disabled={loading}
              className={styles.tryBtn}>
              {loading ? 'Calling live API…' : `Try live ${ep.method} ${ep.path}`}
            </button>
            {liveOutput && <pre className={styles.codeBlock}>{liveOutput}</pre>}
          </div>
        )}
      </div>
    </details>
  );
}

export default function ApiDocsPage() {
  const specUrl = useBaseUrl('/openapi.yaml');
  return (
    <Layout
      title="API Reference"
      description="Interactive OpenAPI 3.1 reference for api.learnalgorithms.dev">
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <main className={styles.container}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>OpenAPI 3.1 Reference</p>
          <h1 className={styles.title}>learnalgorithms.dev API</h1>
          <p className={styles.subtitle}>
            Privacy-preserving REST API written with the Python standard library and SQLite. Stores
            no personal data or IP addresses. Click any endpoint below to inspect its schema or try
            live public requests.
          </p>
          <div className={styles.metaRow}>
            <span className={styles.baseUrl}>{API_BASE}</span>
            <a href={specUrl} download="openapi.yaml" className={styles.downloadLink}>
              Download openapi.yaml ↓
            </a>
          </div>
        </header>

        {GROUPS.map((group) => (
          <section key={group.name} aria-label={group.name}>
            <h2 className={styles.groupTitle}>{group.name}</h2>
            <div className={styles.list}>
              {group.endpoints.map((ep) => (
                <EndpointCard key={`${ep.method}-${ep.path}`} ep={ep} />
              ))}
            </div>
          </section>
        ))}
      </main>
    </Layout>
  );
}
