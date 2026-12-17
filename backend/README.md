# CyberGuard backend — Supabase PostgreSQL

This is a FastAPI backend using SQLAlchemy + Psycopg to connect to the PostgreSQL database hosted by Supabase. The React app calls FastAPI; database credentials stay on the backend and are never put in Vite/browser code.

## A. Create Supabase database
1. Create a project at https://supabase.com/dashboard.
2. In the project, open **Connect** and choose **Session pooler**. Copy the URI.
3. In this backend folder, copy `.env.example` to `.env`.
4. Set `DATABASE_URL` using the actual Supabase pooler values. SQLAlchemy's driver URL must begin `postgresql+psycopg://`. Keep `?sslmode=require`.
5. Set `SECRET_KEY` to a random secret of at least 32 characters. Do not commit `.env` or share the database password.

Example format (not a real connection):
`postgresql+psycopg://postgres.PROJECT_REF:URL_ENCODED_PASSWORD:POOLER_HOST:5432/postgres?sslmode=require`

Use the exact host/user/port shown in your Supabase Connect panel. If the password has reserved URL characters, URL-encode it. Do not paste credentials into chat.

## B. Install and run on Windows
Open PowerShell in this `backend` directory. Install Python 3 from https://www.python.org/downloads/windows/ first and select **Add python.exe to PATH**.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Edit .env with your real Supabase URL and SECRET_KEY, then:
uvicorn app.main:app --reload --port 8000
```

If activation is blocked, use:
```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Open http://127.0.0.1:8000/docs. Tables are created automatically on first successful startup: users, devices, alerts, security_events, lost_devices, reports, preferences.

## C. Frontend
In `cyberguard-frontend/.env`, set `VITE_API_BASE_URL=http://127.0.0.1:8000`, then restart Vite. The existing frontend API helper is a request scaffold; the demo pages are not automatically converted to live data. Protected API calls must send `Authorization: Bearer <access_token>`.

## API routes
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- `GET /api/dashboard/summary`, `GET /api/dashboard/activity`
- `GET/POST /api/devices`, `GET/PATCH/DELETE /api/devices/{id}`
- `GET /api/alerts`, `POST /api/alerts/{id}/acknowledge`
- `GET /api/security/events`, `POST /api/security/scans`
- `GET/POST /api/lost-devices`, `GET/POST /api/reports`
- `GET /api/settings/profile`, `GET/PUT /api/settings/preferences`

## Security and limitations
The backend uses its own JWT authentication and hashes passwords; it does not use Supabase Auth. It accesses PostgreSQL using a server-side database connection. Never expose the database URL/password or service-role key in frontend code. Restrict CORS for deployment, use HTTPS, rotate secrets, add rate limits, backups and migrations (Alembic) before production. The scan endpoint is only a demo event: it does not scan endpoints, locate devices, detect malware, or run AI analysis. The initial `create_all` is convenient for a student demo; use migrations for future schema changes.
