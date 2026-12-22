#!/usr/bin/env bash
# Installs (or updates) the code runner of learnalgorithms.dev on the server.
# Run as root from this folder: sudo ./install.sh
# Safe to run again: every step checks what is already done.
set -euo pipefail
cd "$(dirname "$0")"

RUNNER_GID=10002   # group la-runner-api: the API container joins it to open the socket
JAVA_IMAGE=eclipse-temurin:21-jdk-alpine
PYTHON_IMAGE=python:3.12-alpine

echo "== 1. gVisor (runsc)"
if ! command -v runsc >/dev/null; then
  apt-get update
  apt-get install -y apt-transport-https ca-certificates curl gnupg
  curl -fsSL https://gvisor.dev/archive.key | gpg --dearmor -o /usr/share/keyrings/gvisor-archive-keyring.gpg
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/gvisor-archive-keyring.gpg] https://storage.googleapis.com/gvisor/releases release main" \
    > /etc/apt/sources.list.d/gvisor.list
  apt-get update
  apt-get install -y runsc
fi
if ! docker info --format '{{json .Runtimes}}' | grep -q runsc; then
  runsc install                # adds the runtime to /etc/docker/daemon.json
  systemctl reload docker      # reload, not restart: the running containers keep running
fi
docker info --format '{{json .Runtimes}}' | grep -q runsc || { echo "runsc is not registered in Docker"; exit 1; }

echo "== 2. User and group"
getent group la-runner-api >/dev/null || groupadd --gid "$RUNNER_GID" la-runner-api
id la-runner >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin --gid la-runner-api la-runner
usermod -aG docker la-runner

echo "== 3. Images (the containers have no network, so they are pulled here)"
docker pull -q "$JAVA_IMAGE"
docker pull -q "$PYTHON_IMAGE"

echo "== 4. Service"
install -D -m 0644 runner.py /opt/la-runner/runner.py
install -m 0644 la-runner.service /etc/systemd/system/la-runner.service
systemctl daemon-reload
systemctl enable la-runner
systemctl restart la-runner
sleep 2
systemctl --no-pager --lines=5 status la-runner

echo "== 5. Smoke test"
curl -sS --unix-socket /run/la-runner/runner.sock -H 'Content-Type: application/json' \
  -d '{"lang":"java","files":{"Main.java":"public class Main { public static void main(String[] a) { System.out.println(\"Hello from Java \" + Runtime.version()); } }"}}' \
  http://localhost/execute; echo
curl -sS --unix-socket /run/la-runner/runner.sock -H 'Content-Type: application/json' \
  -d '{"lang":"python","files":{"main.py":"import platform; print(\"Hello from Python\", platform.python_version())"}}' \
  http://localhost/execute; echo
echo "== 6. Isolation check (expected: network blocked, read-only, uid 65534, gVisor kernel 4.4.0)"
python3 - > /tmp/la-runner-probe.json <<'PY'
import json
probe = """import os, platform, socket
try:
    socket.create_connection(("1.1.1.1", 80), 2)
    print("network: OPEN (bad)")
except OSError:
    print("network: blocked")
try:
    open("/probe", "w")
    print("file system: WRITABLE (bad)")
except OSError:
    print("file system: read-only")
print("uid:", os.getuid())
print("kernel seen by the program:", platform.release())
"""
print(json.dumps({"lang": "python", "files": {"main.py": probe}}))
PY
curl -sS --unix-socket /run/la-runner/runner.sock -H 'Content-Type: application/json' \
  -d @/tmp/la-runner-probe.json http://localhost/execute; echo
rm -f /tmp/la-runner-probe.json
echo "Done. Next: connect the API to the socket (see README.md)."
