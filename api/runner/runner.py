#!/usr/bin/env python3
"""Code runner of learnalgorithms.dev.

Runs the Java (and Python) programs of the lessons that readers send with the
"Run" button, each one in a new, throwaway container:

- gVisor (runtime runsc): the program talks to a user-space kernel, not to the
  kernel of the server;
- no network, read-only file system with a small /tmp, unprivileged user, no
  Linux capabilities, no-new-privileges;
- limits on memory, CPU, processes, open files, file size, time and output;
- one program at a time; the rest wait in a queue for a few seconds.

It listens only on a Unix socket, which only the API container can open
(group la-runner-api). The API validates the request, puts the reader's code in
the program of the lesson and calls POST /execute here; this process is the
only one that can start containers. Python standard library only.

Request:  {"lang": "java" | "python", "files": {"Main.java": "..."}}
Response: {"status": "ok" | "timeout", "exitCode": int, "output": str,
           "truncated": bool, "seconds": float}
"""

import io
import json
import logging
import os
import re
import socketserver
import subprocess
import tarfile
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler

SOCKET = os.environ.get("RUNNER_SOCKET", "/run/la-runner/runner.sock")
DOCKER = os.environ.get("RUNNER_DOCKER", "docker")
RUNTIME = os.environ.get("RUNNER_RUNTIME", "runsc")
TIME_LIMIT = float(os.environ.get("RUNNER_TIME_LIMIT", "15"))   # seconds, including start-up and compilation
QUEUE_WAIT = float(os.environ.get("RUNNER_QUEUE_WAIT", "20"))   # seconds a request may wait for its turn
PARALLEL = int(os.environ.get("RUNNER_PARALLEL", "1"))          # programs running at the same time
MAX_OUTPUT = 20_000            # characters of output returned
MAX_BODY = 256 * 1024          # bytes of a request
MAX_FILE = 64 * 1024           # bytes of one file
MAX_FILES = 4
FILE_RE = re.compile(r"^[A-Za-z_][A-Za-z0-9_]{0,62}\.(java|py)$")
LABEL = "learnalgorithms-runner=1"

LANGS = {
    "java": {
        "image": os.environ.get("RUNNER_JAVA_IMAGE", "eclipse-temurin:21-jdk-alpine"),
        "main": "Main.java",
        # the single-file source launcher compiles Main.java in memory and runs it
        "command": ["java", "-Xmx128m", "-Xss16m", "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1",
                    "-XX:-UsePerfData", "-Xshare:auto", "Main.java"],
    },
    "python": {
        "image": os.environ.get("RUNNER_PYTHON_IMAGE", "python:3.12-alpine"),
        "main": "main.py",
        "command": ["python3", "-B", "-E", "-s", "main.py"],
    },
}

# Inside the container: unpack the files (a tar archive on stdin) and run.
UNPACK = 'mkdir /tmp/run && cd /tmp/run && tar -xf - && exec "$@"'

log = logging.getLogger("la-runner")
slots = threading.BoundedSemaphore(PARALLEL)


def docker_command(lang, name):
    spec = LANGS[lang]
    return [
        DOCKER, "run", "--rm", "-i", "--name", name, "--label", LABEL,
        "--runtime", RUNTIME,
        "--network", "none",
        "--read-only", "--tmpfs", "/tmp:rw,nosuid,nodev,size=64m,mode=1777",
        "--user", "65534:65534",
        "--cap-drop", "ALL", "--security-opt", "no-new-privileges",
        "--memory", "256m", "--memory-swap", "256m", "--cpus", "1", "--pids-limit", "64",
        "--ulimit", "nofile=64:64", "--ulimit", "fsize=8388608:8388608",
        "--log-driver", "none", "--env", "HOME=/tmp",
        spec["image"], "sh", "-c", UNPACK, "sh", *spec["command"],
    ]


def validate(data):
    """Returns (lang, files) or raises ValueError."""
    if not isinstance(data, dict):
        raise ValueError("invalid request")
    lang, files = data.get("lang"), data.get("files")
    if lang not in LANGS:
        raise ValueError("invalid lang")
    if not isinstance(files, dict) or not (1 <= len(files) <= MAX_FILES):
        raise ValueError("invalid files")
    for name, text in files.items():
        if not isinstance(name, str) or not FILE_RE.match(name) or not isinstance(text, str):
            raise ValueError("invalid file")
        if len(text.encode()) > MAX_FILE:
            raise ValueError("file too large")
    if LANGS[lang]["main"] not in files:
        raise ValueError("missing main file")
    return lang, files


def archive(files):
    buffer = io.BytesIO()
    with tarfile.open(fileobj=buffer, mode="w") as tar:
        for name, text in files.items():
            data = text.encode()
            info = tarfile.TarInfo(name)
            info.size, info.mode, info.mtime = len(data), 0o644, 0
            tar.addfile(info, io.BytesIO(data))
    return buffer.getvalue()


def execute(lang, files, popen=subprocess.Popen, kill=None):
    """Runs the program in a new container and returns the response."""
    name = f"la-run-{uuid.uuid4().hex[:16]}"
    started = time.monotonic()
    proc = popen(docker_command(lang, name), stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                 stderr=subprocess.STDOUT)
    chunks, size = [], [0]

    def read():
        # keep reading (so the program never blocks on a full pipe), keep only the start
        for block in iter(lambda: proc.stdout.read(4096), b""):
            if size[0] <= MAX_OUTPUT * 4:
                chunks.append(block)
            size[0] += len(block)

    reader = threading.Thread(target=read, daemon=True)
    reader.start()
    try:
        proc.stdin.write(archive(files))
        proc.stdin.close()
    except (BrokenPipeError, OSError):
        pass
    status = "ok"
    try:
        proc.wait(timeout=TIME_LIMIT)
    except subprocess.TimeoutExpired:
        status = "timeout"
        (kill or kill_container)(name)
        try:
            proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait()
    reader.join(timeout=5)
    proc.stdout.close()
    text = b"".join(chunks).decode("utf-8", errors="replace")
    truncated = len(text) > MAX_OUTPUT or size[0] > MAX_OUTPUT * 4
    return {
        "status": status,
        "exitCode": proc.returncode if status == "ok" else None,
        "output": text[:MAX_OUTPUT],
        "truncated": truncated,
        "seconds": round(time.monotonic() - started, 2),
    }


def kill_container(name):
    subprocess.run([DOCKER, "kill", name], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=15)


def remove_leftovers():
    """Removes containers left by a previous run of this service (after a crash)."""
    ids = subprocess.run([DOCKER, "ps", "-aq", "--filter", f"label={LABEL}"], capture_output=True, text=True).stdout.split()
    if ids:
        subprocess.run([DOCKER, "rm", "-f", *ids], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


class Handler(BaseHTTPRequestHandler):
    server_version = "la-runner"
    sys_version = ""

    def log_message(self, fmt, *args):  # no code and no client data in the logs
        log.info("%s %s", self.command, self.path)

    def send_json(self, status, payload):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/health":
            return self.send_json(200, {"status": "ok", "langs": sorted(LANGS)})
        self.send_json(404, {"error": "not found"})

    def do_POST(self):
        if self.path != "/execute":
            return self.send_json(404, {"error": "not found"})
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = -1
        if not (0 < length <= MAX_BODY):
            return self.send_json(400, {"error": "invalid request"})
        try:
            lang, files = validate(json.loads(self.rfile.read(length)))
        except (ValueError, UnicodeDecodeError) as e:
            return self.send_json(400, {"error": str(e) if isinstance(e, ValueError) else "invalid request"})
        if not slots.acquire(timeout=QUEUE_WAIT):
            return self.send_json(503, {"error": "busy"})
        try:
            result = execute(lang, files)
        except Exception:
            log.exception("run failed")
            return self.send_json(500, {"error": "run failed"})
        finally:
            slots.release()
        log.info("%s run: %s in %.1f s", lang, result["status"], result["seconds"])
        self.send_json(200, result)


class Server(socketserver.ThreadingMixIn, socketserver.UnixStreamServer):
    daemon_threads = True

    def get_request(self):  # BaseHTTPRequestHandler expects an address tuple
        request, _ = super().get_request()
        return request, ("unix", 0)


def main():
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    remove_leftovers()
    if os.path.exists(SOCKET):
        os.unlink(SOCKET)
    old = os.umask(0o117)  # socket: rw for the user and the group (la-runner-api) only
    try:
        server = Server(SOCKET, Handler)
    finally:
        os.umask(old)
    log.info("listening on %s", SOCKET)
    server.serve_forever()


if __name__ == "__main__":
    main()
