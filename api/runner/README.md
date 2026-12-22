# Code runner

Runs on the server the Java code of the lessons when a reader presses **Run** (Python and JavaScript run in the reader's browser). Each program runs in a new container that is destroyed at the end:

| Measure | How |
| :--- | :--- |
| Kernel isolation | gVisor (`--runtime runsc`): the program talks to a user-space kernel, not to the kernel of the server |
| No network | `--network none` |
| No persistent files | read-only root file system, 64 MB `/tmp` (tmpfs), files of at most 8 MB |
| No privileges | user 65534 (nobody), `--cap-drop ALL`, `no-new-privileges` |
| Limits | 256 MB of memory without swap, 1 CPU, 64 processes, 64 open files, 15 s (including compilation), 20,000 characters of output |
| One at a time | the rest wait in a queue for up to 20 s, then get "busy" |

```
browser ── HTTPS ──▶ proxy ──▶ API container ── Unix socket ──▶ la-runner (host) ── docker run --runtime runsc ──▶ container
                              POST /run                         /run/la-runner/runner.sock
```

- **The API** (`POST /run`) checks the origin, the rate limit (120 runs per hour and IP), the block and the language, and the size of the code (20,000 characters). It puts the code in the program of the block, as published by the site in `https://learnalgorithms.dev/code-runs/<block>.json` (the same program that `npm test` checks), and passes it to the runner. It never touches Docker.
- **The runner** (`runner.py`, standard library only) is a systemd service with its own user. It is the only process that can start containers (group `docker`), it listens only on a Unix socket that only the API container can open (group `la-runner-api`, gid 10002), and it accepts only `{lang, files}`, with fixed images and commands. Neither the code nor the output is stored or logged.

## Install

On the server, as root, from a copy of this folder:

```bash
sudo ./install.sh
```

It installs gVisor and registers it in Docker (`systemctl reload docker`: the running containers are not restarted), creates the user and the group, pulls the Java and Python images, installs and starts the service, and runs a smoke test and an isolation check (network blocked, read-only file system, uid 65534, the kernel version of gVisor instead of the server's). It can be run again to update the runner.

Then restart the API with the socket mounted (`docker-compose.yml` already has it):

```bash
cd api && docker compose up -d --build
```

And, on the site, add `'java'` to `SERVER_LANGUAGES` in `src/utils/codeRunner.js` and a sentence to the privacy page: the Java code is sent to the server, run and not stored.

## Operate

- Status and logs: `systemctl status la-runner`, `journalctl -u la-runner`.
- Health: `curl --unix-socket /run/la-runner/runner.sock http://localhost/health`.
- Update the images every month (`docker pull eclipse-temurin:21-jdk-alpine python:3.12-alpine`) and gVisor with the system updates (`apt upgrade`).
- To switch it off: `systemctl disable --now la-runner`; the API then answers 503 and the site says the runner is not available.

## Tests

`api/tests/test_runner.py` (validation, flags of the container, output limit, time limit, the HTTP interface) and the `RunTest` class of `api/tests/test_server.py` (`POST /run`) run in GitHub Actions without Docker.
