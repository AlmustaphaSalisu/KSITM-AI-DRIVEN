# KSITM — AI-Driven Smart Learning Analytics System

Production-oriented monorepo: **HTML + Tailwind + JavaScript** frontend, **Node.js (Express)** API with **PostgreSQL**, **Python FastAPI** ML service, **JWT + RBAC**, CSV ingestion, and **dropout risk scoring** integrated end-to-end.

## Repository layout

```
frontend/          Static UI (pages, components, styles, assets)
backend/           Express app: server.js, migrations/, routes, …
ai_engine/         FastAPI + scikit-learn (train / predict / metrics)
database/          Optional manual SQL (same as migrations; for local psql)
server.js          Root shim → loads backend/server.js
render.yaml        Render Blueprint example (rootDir: backend)
ecosystem.config.js   PM2 entry (API)
```

### Where is `server.js`?

The HTTP server is **`backend/server.js`**. From the repository root you can also run **`node server.js`**, which delegates to `backend/server.js`.

On startup, **`backend/server.js` runs database migrations** from `backend/migrations/*.sql` (unless `RUN_MIGRATIONS_ON_START=false`). You do **not** need the Render shell to apply schema or demo seed for a fresh database.

| Env | Effect |
|-----|--------|
| `RUN_MIGRATIONS_ON_START=false` | Skip migrations (you manage DB yourself) |
| `SKIP_DEMO_SEED=true` | Apply only `001_*` schema; skip `002_*` demo data (migration is still recorded so it will not run later unless you delete that row from `schema_migrations`) |
| `DISABLE_PUBLIC_REGISTER=true` | Disable `POST /auth/register` |
| `DATABASE_SSL=true` | Use TLS for Postgres (typical on Render) |

**New migrations:** add `003_description.sql`, `004_...sql`, etc. under `backend/migrations/`. Each file runs **once** (tracked in `schema_migrations`).

## Prerequisites

- Node.js 18+
- PostgreSQL 14+ (with extensions: `pgcrypto` for SQL seed passwords)
- Python 3.11+ (for the AI engine)

## 1. Database

**Option A — automatic (recommended for Render):** set `DATABASE_URL` (and usually `DATABASE_SSL=true` on Render). On `npm start`, migrations apply `001_initial_schema.sql` then `002_seed_demo_data.sql` unless `SKIP_DEMO_SEED=true`.

**Option B — manual (local):**

```bash
createdb ksitm
psql -d ksitm -f database/schema.sql
psql -d ksitm -f database/seed.sql
```

(`database/*.sql` mirrors the migration files; you can use either path.)

**Seed logins** (if `crypt()` hashes verify correctly in your environment):

| Role           | Email               | Password      |
|----------------|---------------------|---------------|
| Lecturer       | lecturer@ksitm.edu  | Lecturer@123  |
| Academic admin | academic@ksitm.edu  | Academic@123  |
| System admin   | sysadmin@ksitm.edu  | Admin@123     |

If login fails with “Invalid credentials”, run the Node bcrypt seeder (uses the same emails/passwords):

```bash
cd backend
cp .env.example .env   # set DATABASE_URL and JWT_SECRET
npm install
npm run seed:node
```

## 2. Backend (Node.js)

```bash
cd backend
cp .env.example .env
```

Set at minimum:

- `DATABASE_URL` — e.g. `postgresql://postgres:postgres@localhost:5432/ksitm`
- `JWT_SECRET` — long random string
- `AI_ENGINE_URL` — default `http://127.0.0.1:8000`
- `RISK_ALERT_THRESHOLD` — default `0.65` (alerts when `risk_score` exceeds this)

```bash
npm install
npm start
```

The API serves the **frontend** from `../frontend` and listens on `PORT` (default **3000**).

Open: `http://localhost:3000`

**Registration UI:** `/pages/register.html` (linked from the login page).

## Deploy on Render

1. Create a **PostgreSQL** instance on Render; copy **Internal Database URL** (or External if required).
2. Create a **Web Service** from this repo. Use **either**:
   - **Recommended (simplest):** leave **Root Directory** **empty** (repo root). The repo now includes a root **`package.json`** so **Build** = `npm install` and **Start** = `npm start` work: `postinstall` installs `backend/` deps, and `start` runs `node backend/server.js`.
   - **Alternative:** set **Root Directory** to **`backend`**, then **Build** = `npm install`, **Start** = `npm start`.

   If you see **`ENOENT: package.json`** in the build log, Render is building the repo root without a root `package.json` — **pull the latest repo** (with root `package.json`) **or** set **Root Directory** to **`backend`**.

3. Environment variables (minimum):
   - `DATABASE_URL` — from the Postgres resource
   - `DATABASE_SSL` — `true` (this project enables TLS when this is set)
   - `JWT_SECRET` — long random string
   - Optional: `SKIP_DEMO_SEED=true` if you do not want demo users/students on production
   - Optional: `DISABLE_PUBLIC_REGISTER=true` to turn off self-service signup
   - Optional: `AI_ENGINE_URL` if you deploy the FastAPI service separately

You can import `render.yaml` as a Blueprint, then attach the database and set secrets in the dashboard.

## 3. AI engine (FastAPI)

Create `model.pkl` before predictions (pick one):

**A. Local training script**

```bash
cd ai_engine
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt
python training/train_model.py
```

**B. HTTP training** (after Uvicorn is up)

```bash
cd ai_engine
pip install -r requirements.txt
# Windows:
start_ai.bat
# Or:
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Then (as system admin from the UI, or with `curl` + JWT):

`POST /ai/train` on the Node API proxies to FastAPI `POST /train_model`.

## 4. PM2 (production-style)

From the repo root (after `backend/.env` exists):

```bash
pm2 start ecosystem.config.js
```

## API reference (Node)

Base URL: same origin as the UI when using the bundled static server, or your deployed host.

| Method | Path | Auth | Roles | Description |
|--------|------|------|-------|-------------|
| POST | `/auth/register` | No | — | Create account (role **lecturer**); returns JWT |
| POST | `/auth/login` | No | — | JWT login |
| GET | `/auth/me` | Yes | all | Current user |
| GET/POST/PATCH/DELETE | `/users` | Yes | system_admin | User CRUD |
| GET | `/students` | Yes | all | List students |
| GET | `/students/:id` | Yes | all | Student detail |
| GET | `/students/:id/analytics` | Yes | all | Features + latest prediction |
| POST/PUT/DELETE | `/students` | Yes | academic_admin / system_admin | Mutations |
| GET/POST | `/attendance` | Yes | all / lecturer+ | List / create |
| GET/POST | `/ca` | Yes | all / lecturer+ | CA scores |
| GET/POST | `/exams` | Yes | all / lecturer+ | Exams |
| GET | `/reports/overview` | Yes | academic_admin, system_admin | Totals + risk breakdown |
| GET | `/reports/course-performance` | Yes | lecturer+ | Avg exam by course |
| GET | `/reports/attendance` | Yes | lecturer+ | Attendance counts |
| GET | `/reports/departments` | Yes | academic_admin, system_admin | Dept stats |
| GET | `/reports/dropout-trend` | Yes | academic_admin, system_admin | Weekly avg risk |
| GET | `/reports/logs` | Yes | system_admin | Audit log |
| POST | `/ai/predict/:studentId` | Yes | lecturer+ | Features → FastAPI → DB row |
| POST | `/ai/predict-all` | Yes | academic_admin, system_admin | Batch predict |
| GET | `/ai/alerts` | Yes | lecturer+ | Students with `risk_score > threshold` |
| GET | `/ai/predictions` | Yes | lecturer+ | Recent predictions |
| POST | `/ai/train` | Yes | system_admin | Proxy train |
| GET | `/ai/metrics` | Yes | system_admin, academic_admin | Model metrics |
| POST | `/upload/csv` | Yes | academic_admin, system_admin | Multipart `file` |
| GET/PATCH | `/settings` | Yes | system_admin | Safe config + session threshold tweak |

**Authorization header:** `Authorization: Bearer <token>`

## FastAPI endpoints (`AI_ENGINE_URL`)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Liveness |
| POST | `/train_model` | Train `RandomForestClassifier`, save `model.pkl` |
| POST | `/predict` | Body: `{ "student_id": optional, "features": { attendance_rate, avg_ca, avg_exam, absences_last_30d } }` |
| GET | `/metrics` | Accuracy / report when model exists |

**Risk labels:** `SAFE` / `AT-RISK` / `HIGH-RISK` from predicted dropout probability.

## RBAC summary

- **Lecturer** — course/attendance analytics, student analytics, risk alerts, predict.
- **Academic admin** — institutional reports, departments, dropout trend, CSV upload, batch predict.
- **System admin** — users, logs, settings, AI train, upload.

## CSV upload format

Use a `type` column per row: `student`, `attendance`, `ca`, `exam`. See `frontend/assets/sample_upload.csv`.

## Security notes

- Passwords: bcrypt in Node; SQL seed uses `pgcrypto` `crypt()` (compatible with bcrypt verify).
- JWT secret must be strong in production.
- Helmet + CORS + express-validator on sensitive routes; audit logging on authenticated requests.

## Sample ML dataset

`ai_engine/training/sample_training_data.csv` — used by `training/train_model.py` and default `POST /train_model`.

---

**Note:** `ai_engine/model.pkl` is generated by training and is gitignored. Until it exists, `/predict` returns **503** from FastAPI; train first via script or `POST /ai/train`.
