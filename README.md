# Calculator

A keypad calculator with a React + TypeScript (Vite) frontend and a Go REST API. All arithmetic runs in the backend.

## Quick start with Docker
You need Docker with Compose (Docker Desktop includes both). Unzip the project, then:

    cd calculator-app
    docker compose up --build

Open http://localhost:8080. One container serves the interface and the API. The first build downloads images and packages, and runs the tests.

| Task | Command |
|---|---|
| Run in the background | `docker compose up --build -d` |
| See status / logs | `docker compose ps` / `docker compose logs -f` |
| Stop and remove | `docker compose down` |

If port 8080 is busy, change `"8080:8080"` to `"3000:8080"` in `docker-compose.yml` and open port 3000.

## Run without Docker (development)
You need Go 1.22+ and Node 22+.

Terminal 1:

    cd backend
    go run ./cmd/api

Terminal 2:

    cd frontend
    npm ci
    npm run dev

Open http://localhost:5173. Vite forwards `/api` to the backend on port 8080.

## Production build without Docker

    cd frontend
    npm ci
    npm run build
    cd ../backend
    go build -o api ./cmd/api
    STATIC_DIR=../frontend/dist ./api

In Windows PowerShell, replace the last two lines with:

    go build -o api.exe ./cmd/api
    $env:STATIC_DIR="..\frontend\dist"; .\api.exe

## Using the calculator
Click the keys or use the keyboard or number pad (Num Lock on).

| Key | Action |
|---|---|
| `0`-`9`, `.` or `,` | Enter a number |
| `+` `-` `*` `/` `^` | Operation |
| `Enter` or `=` | Calculate (repeat to apply again) |
| `r` / `%` | Square root / percentage |
| `Backspace` / `Delete` / `Esc` | Delete digit / clear entry / clear all |

Operations run left to right (2 + 3 × 4 = 20). `200 + 15 %` then `=` gives 230. Results show 12 significant digits.

## Configuration
All variables are optional.

| Variable | Used by | Default |
|---|---|---|
| `PORT` | backend | `8080` (the Docker port mapping and health check expect this) |
| `STATIC_DIR` | backend, built UI folder | empty (API only); `/app/web` in Docker |
| `ALLOWED_ORIGIN` | backend CORS | `http://localhost:5173` |
| `API_PROXY_TARGET` | Vite dev/preview proxy | `http://localhost:8080` |
| `VITE_API_URL` | frontend build, for a separate API host | empty (same origin) |

## API
`GET /health` returns `{"status":"ok"}`.

`POST /api/v1/calculate` takes `operation`, `a` and `b`. Operations: `add`, `subtract`, `multiply`, `divide`, `power`, `sqrt` (no `b`), `percentage` (a% of b).

Examples (bash syntax):

    curl http://localhost:8080/api/v1/calculate -d '{"operation":"add","a":10,"b":5}'
    # {"operation":"add","a":10,"b":5,"result":15}
    curl http://localhost:8080/api/v1/calculate -d '{"operation":"sqrt","a":25}'
    # {"operation":"sqrt","a":25,"result":5}
    curl http://localhost:8080/api/v1/calculate -d '{"operation":"divide","a":1,"b":0}'
    # {"error":{"code":"DIVISION_BY_ZERO","message":"Division by zero is not allowed."}}

### Errors

| Status | Codes |
|---|---|
| 400 | `INVALID_JSON`, `INVALID_NUMBER`, `UNSUPPORTED_OPERATION`, `MISSING_OPERAND` |
| 422 | `DIVISION_BY_ZERO`, `NEGATIVE_SQUARE_ROOT`, `RESULT_NOT_FINITE` |
| 500 | `INTERNAL_ERROR` (details are only logged) |

Unknown routes and wrong methods return plain-text 404/405.

## Tests and coverage

    cd backend
    go test ./... -cover
    go test ./... -coverprofile=coverage.out
    go tool cover -html=coverage.out -o coverage.html

    cd ../frontend
    npm ci
    npm test
    npm run test:coverage

Backend report: `backend/coverage.html`. Frontend summary prints in the terminal; files go to `frontend/coverage/`.

## Project structure

    backend/cmd/api               server startup, static files
    backend/internal/calculator   arithmetic, no HTTP
    backend/internal/handler      request models, validation, errors
    backend/internal/middleware   CORS, panic recovery
    frontend/src                  components, hooks, services, types, utils
    frontend/tests                Vitest tests
    Dockerfile, docker-compose.yml

## Design decisions
- Go's standard library is enough for two endpoints.
- One container and one origin keep deployment simple.
- Operand pointers distinguish a missing value from zero.
- Key presses are queued so fast typing stays in order.
- Numbers are `float64`, so very large or precise decimals can lose accuracy.

## Claude Chat
https://claude.ai/share/b0d58b25-394f-4f95-aa33-113306f20346