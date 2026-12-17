# Backend integration area (Python / FastAPI)

This repository is still a **frontend-only React/Vite project**. The files in
`src/services/` reserve a clean integration point for the Python backend.
No Python server, database, or real authentication is included in this ZIP.

## Where backend integration code belongs

- `src/services/api.js` — shared fetch client and base URL.
- `src/services/endpoints.js` — proposed API route names.
- `src/services/backendApi.js` — example functions the React pages can call.
- `.env.example` — backend URL configuration.

## Configure the backend URL

1. Copy `.env.example` to `.env` in the project root.
2. Set `VITE_API_BASE_URL` to the backend's reachable URL.
   - Same computer: `http://127.0.0.1:8000`
   - Phone testing on the same Wi-Fi: use the laptop's LAN IPv4 address,
     for example `http://192.168.1.20:8000` (replace with the actual address).
3. Restart Vite after changing `.env`.

Do not use `localhost` as the backend hostname from a phone: on the phone,
`localhost` refers to the phone itself. The backend must listen on
`0.0.0.0`, and Windows Firewall must allow the backend port on a private
network. Use HTTPS for deployed production applications.

## Proposed endpoint contract

These are suggested route names only. The frontend and backend developers
must agree on exact paths, methods, authentication, and JSON shapes.

| Feature | Method | Suggested path |
|---|---|---|
| Register | POST | `/api/auth/register` |
| Login | POST | `/api/auth/login` |
| Current user | GET | `/api/auth/me` |
| Dashboard summary | GET | `/api/dashboard/summary` |
| Devices | GET | `/api/devices` |
| Device details | GET | `/api/devices/{device_id}` |
| Update device | PATCH | `/api/devices/{device_id}` |
| Security events | GET | `/api/security/events` |
| Start scan | POST | `/api/security/scans` |
| Alerts | GET | `/api/alerts` |
| Acknowledge alert | POST | `/api/alerts/{alert_id}/acknowledge` |
| Report lost device | POST | `/api/lost-devices` |
| Reports | GET / POST | `/api/reports` |

## Before connecting the UI

Ask the backend developer for:
- Base URL and API version.
- Exact endpoint paths and HTTP methods.
- Request and response JSON examples for every endpoint.
- JWT access/refresh token format and expiry behavior.
- CORS configuration allowing the frontend origin.
- Error response format and validation rules.

Then import the relevant functions from `src/services/backendApi.js` into
the React page and replace its demo data/actions. Do not assume these
placeholder endpoint names match the actual backend until confirmed.
