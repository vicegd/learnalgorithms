# Threat model of the learnalgorithms.dev API

STRIDE analysis of `api.learnalgorithms.dev`. Reviewed whenever an endpoint is added.

## Assets

- Integrity of the feedback votes, comments, and anonymous telemetry events.
- Secrets: GitHub webhook secret, admin token, badge secret, survey code, key of the e-mail provider.
- Availability of the API, and of the other services hosted on the same server.
- Privacy of the visitors: no personal data may be collected.

## Trust boundaries

Browser → HTTPS → reverse proxy (Caddy or nginx) → API container (127.0.0.1:8080) → SQLite volume.
API container → Unix socket → code runner (host service `la-runner`) → one gVisor container per run (`POST /run`, see `runner/README.md`).
GitHub calls the webhook endpoint. The IP-to-country table is a local file in the data volume, so no visitor data leaves the server.
API container → STARTTLS → e-mail provider (Resend), only to tell the teacher about new questions: the lesson, the text and a link to the panel. The questions are anonymous, without IP address or ticket, and the privacy page says that they are sent by e-mail (`NOTIFY_INCLUDE_TEXT=0` leaves out the text).

## Threats and mitigations

| STRIDE | Threat | Mitigation |
| :--- | :--- | :--- |
| **S**poofing | Forged GitHub webhooks | HMAC-SHA256 signature verified in constant time |
| Spoofing | Access to the admin endpoints (`/admin/*`) | Random 256-bit bearer token, compared in constant time; HTTPS only; `Cache-Control: no-store` |
| Tampering | Progress badges edited by hand | Signed by the API with HMAC-SHA256 and a secret that never leaves the server (`BADGE_SECRET`); checked in constant time; the payload is validated and contains no personal data. The progress itself is self-reported, so a badge is not a certificate |
| Spoofing | Survey answers from people outside the course | Shared course code (`SURVEY_CODE`) compared in constant time; the survey is closed while it is empty; one code for the whole group, so answers stay anonymous |
| Spoofing | Reading someone else's answer to a private question | Random ticket of about 59 bits shown once to the asker; only its SHA-256 hash is stored; at most 20 tickets per status request |
| Spoofing | Client faking its IP to dodge limits | Only `X-Real-IP` set by the proxy is trusted; the proxy overwrites it |
| **T**ampering | SQL injection | Bound parameters only; strict validation of every field |
| Tampering | Votes or telemetry from other websites (CSRF) | `Origin` must be `https://learnalgorithms.dev`; JSON content type required |
| Tampering | Ballot stuffing by bots | Honeypot field, minimum time on page, one vote per page and day, rate limit |
| Tampering | Crawlers and monitors inflating visit statistics | Clients without a browser `User-Agent` or with a bot-like one: only the robot name and page are counted (`bot_hits`), their events are discarded; visitors that open one page and never leave it are reported as probable robots |
| Tampering | Arbitrary or oversized telemetry payloads (`POST /events`) | Strict allowlist for `eventType`, path regex for `page`, UUID check for `sessionId`, max 20 events/batch, 512 B metadata cap, clamped `durationMs`/`scrollPct` |
| Tampering | CSV formula injection in `/admin/events?format=csv` (CWE-1236) | Leading `=`, `+`, `-`, `@`, `\t`, `\r` neutralized with a leading apostrophe in `csv_safe` |
| **R**epudiation | Unknown changes to the deployment | Code, configuration and this document versioned in Git |
| **I**nformation disclosure | Leaking secrets | Secrets only in `.env` (mode 600) on the server; never in Git (push protection on) |
| Information disclosure | Personal data of visitors | No IPs stored or logged; daily-rotating salted hashes for rate limits; telemetry uses random per-session UUIDs in `sessionStorage` and a visitor key (HMAC of IP and browser with a salt kept in memory that changes every day, so visits cannot be linked across days); country from a local table, only the two-letter code kept; only the domain of the referring site; the log of the proxy has no IP addresses (`deploy/nginx-api.conf`) |
| Information disclosure | Stored XSS through comments | API returns JSON only with `nosniff` and `default-src 'none'`; comments are shown only as text |
| Information disclosure | Version fingerprinting | `Server` header removed by the proxy |
| **D**enial of service | Floods of requests | Per-IP rate limits, 4 KB body limit (1 MB at the proxy), 15 min cache of popular lessons |
| Denial of service | Starving the other services of the server | Container limited to 0.5 CPU, 256 MB and 100 processes |
| **E**levation of privilege | Container escape or abuse | Non-root user, read-only file system, all capabilities dropped, `no-new-privileges` |
| Elevation of privilege | Vulnerable dependencies | No third-party packages; base image updated by Dependabot; CodeQL analysis |
| Elevation of privilege | Code sent to `POST /run` escaping its sandbox | Each run in a new container with gVisor (user-space kernel), no network, read-only file system, user nobody, no capabilities, `no-new-privileges`; only the code runner can start containers, and the API container cannot reach Docker |
| Elevation of privilege | Abuse of the runner through the API | The runner listens only on a Unix socket of group `la-runner-api` (only the API container joins it), accepts only `{lang, files}` with fixed images and commands, and validates the file names; the API only sends the code of a known block inside the program published by the site |
| Denial of service | Code that loops, forks or fills memory, disk or output (`POST /run`) | 256 MB without swap, 1 CPU, 64 processes, 64 files, 8 MB per file, 64 MB `/tmp`, 15 s, 20,000 characters of output; one run at a time with a 20 s queue; 120 runs per hour and IP; 20,000 characters of code |
| Information disclosure | Code of the readers | Not stored and not logged, by the API or the runner; the run event of the site only says whether the code was edited |
| Elevation of privilege | Server compromise | SSH keys only, firewall with the needed ports only, fail2ban, automatic security updates |

## Verification

- `api/tests`: unit tests for validation, CORS, rate limits, bot filtering, authentication and webhook signatures, run by GitHub Actions on every change.
- OWASP ZAP baseline scan against the deployed API after each release.

## AI Security (OWASP Top 10 for LLM Applications)

The authenticated endpoint `POST /admin/report/interpret` forwards anonymized ETL teaching reports to an external OpenAI-compatible LLM provider. Specific controls:

- **LLM01 — Indirect Prompt Injection:** Student-submitted feedback comments and search queries are sanitized by `sanitize_for_llm()` to strip directive patterns and wrapped inside explicit `<untrusted_data>…</untrusted_data>` delimiters, while the system prompt instructs the model to treat the block strictly as passive data.
- **LLM02 — Sensitive Information Disclosure (PII):** `sanitize_for_llm()` redacts accidental emails, phone numbers, and Spanish IDs (`DNI`/`NIE`) before any text leaves the VPS. Only aggregated, anonymized telemetry is sent; the private questions are never sent to the LLM.
- **LLM04 / LLM10 — Unbounded Consumption / Cost Abuse:** Access requires `ADMIN_TOKEN` (constant-time `hmac.compare_digest`), a dedicated `LLM_RATE_LIMIT` (`20` requests/hour), input truncation (`16 KB`), and explicit `max_tokens` caps (`900` brief / `4500` detailed).
- **LLM09 — Misinformation / Overreliance:** Output is displayed only to the instructor inside `/admin` alongside the raw ETL report with an explicit *human-in-the-loop* disclaimer and official Core Web Vitals thresholds embedded in the system prompt.
