# learnalgorithms.dev API

Backend of [learnalgorithms.dev](https://learnalgorithms.dev), served at `api.learnalgorithms.dev`. It has no user accounts.

Public endpoints (only accepted from the website's origin, except the webhook):

| Endpoint | Purpose |
| :--- | :--- |
| `GET /health` | Liveness check |
| `POST /feedback` | "Was this page helpful?" vote, with an optional comment |
| `GET /feedback/summary?page=/concepts/...` | Votes of one page |
| `GET /popular` | Most read lessons of the last 7 days, from Matomo |
| `POST /events` | Anonymous usage events (page views, time on page, scroll depth, completions, cheat-sheet filters) |
| `POST /survey` | Anonymous end-of-course survey; requires the shared course code (`SURVEY_CODE`) |
| `POST /questions` | Anonymous private question; returns a one-time ticket |
| `POST /questions/status` | Status and answers of up to 20 tickets |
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
