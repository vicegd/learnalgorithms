# learnalgorithms.dev API

Backend of [learnalgorithms.dev](https://learnalgorithms.dev), served at `api.learnalgorithms.dev`. It has no user accounts.

Public endpoints (only accepted from the website's origin, except the webhook):

| Endpoint | Purpose |
| :--- | :--- |
| `GET /health` | Liveness check |
| `POST /feedback` | "Was this page helpful?" vote, with an optional comment |
| `GET /feedback/summary?page=/concepts/...` | Votes of one page |
| `GET /popular` | Most read lessons of the last 7 days, from the site's own visit statistics |
| `POST /events` | Anonymous usage events (page views, time on page, scroll depth, completions, study tools) and visit statistics without cookies (daily visitors, country, referring site, language) |
| `POST /survey` | Anonymous end-of-course survey; requires the shared course code (`SURVEY_CODE`) |
| `POST /questions` | Anonymous private question; returns a one-time ticket |
| `POST /questions/status` | Status and answers of up to 20 tickets |
| `POST /run` | Run the Java code of a lesson block in the isolated code runner (`runner/README.md`); the code is not stored |
| `POST /badges/sign`, `POST /badges/verify` | Sign a progress badge with a server-side secret (`BADGE_SECRET`), or check its signature |
| `POST /webhooks/github` | GitHub `issues` events, verified with HMAC-SHA256 |

Teacher endpoints (bearer token):

| Endpoint | Purpose |
| :--- | :--- |
| `GET /admin/feedback`, `GET /admin/issues` | Latest votes and comments; latest GitHub issue events |
| `GET /admin/stats?days=30`, `GET /admin/events?days=30&format=csv` | Aggregated statistics; raw anonymous events in JSON or CSV |
| `GET /admin/survey` | Aggregated survey results |
| `GET /admin/report`, `POST /admin/report/interpret`, `GET /admin/report/history` | Teaching report, its AI-assisted interpretation and saved versions |
| `GET /admin/metrics` | Prometheus metrics |
| `/admin/questions`, `/admin/tasks`, `/admin/docs/{name}` | Questions inbox, to-do list and private documents |

When private questions arrive, the API can send the teacher an e-mail, at most one every 10 minutes (`NOTIFY_*` and `SMTP_*` in `.env`). The message has the lesson, the text of the questions and a link to the panel. With `NOTIFY_INCLUDE_TEXT=0` it leaves out the text, so that it does not pass through the e-mail provider.

It is written with the Python standard library only, runs in a hardened Docker container behind a reverse proxy with HTTPS, and stores its data in SQLite. See [THREAT-MODEL.md](THREAT-MODEL.md) for the security design and [openapi.yaml](openapi.yaml) for the OpenAPI 3.1 contract.

## Run the tests

```bash
python -m unittest discover -s api/tests -v
```

## Deploy

```bash
cd api
cp .env.example .env && chmod 600 .env    # fill in the secrets
docker compose --profile caddy up -d --build
```

Use the `caddy` profile only if ports 80 and 443 are free; otherwise proxy `127.0.0.1:8080` from the existing web server (`deploy/nginx-api.conf`).

### Code runner

`POST /run` runs the Java code of the lessons (the **Run** button) in a separate, isolated service of the server: see [runner/README.md](runner/README.md). Until it is installed, the endpoint answers 503.

### Visit statistics

The API counts visitors without cookies. For each request it computes, in memory, an HMAC of the IP address and the browser with a salt that changes every day, and keeps only the first 16 characters: the same visitor counts once per day, and visits cannot be linked across days. The country comes from a local IP-to-country table, and only its two-letter code is kept; the IP address is never stored or logged. Requests from crawlers and monitors are discarded.

Load the free [DB-IP](https://db-ip.com) "IP to Country Lite" table (CC BY 4.0) once a month, from `api/`:

```bash
sh deploy/update-geoip.sh
```

Without it, visits are recorded without a country.
