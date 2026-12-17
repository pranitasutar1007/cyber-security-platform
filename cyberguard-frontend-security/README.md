# CyberGuard AI — Frontend

Frontend-only React application for the Next-Generation AI Cybersecurity & Device Management Platform.

## Technology used
- React.js + JavaScript
- Vite
- CSS + Tailwind CSS
- Chart.js via react-chartjs-2
- Lucide React icons
- React Router

## Requirements
- Node.js 18 or newer
- npm

## Run locally
1. Extract the ZIP.
2. Open the `cyberguard-frontend` folder in VS Code.
3. Open a terminal in this folder.
4. Install packages:

   ```bash
   npm install
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the URL shown by Vite, usually `http://localhost:5173`.

For mobile testing on the same Wi-Fi, run:

```bash
npm run dev -- --host 0.0.0.0
```

Then open the `Network` URL printed by Vite on your phone. If Windows Firewall prompts, allow Node.js on your private network.

## Demo login
The app is frontend-only and uses local demo state. Use any non-empty email and password on the login screen. This is not real authentication.

## Backend integration
The app currently runs with sample data so it can be demonstrated without a backend. A small API helper is included at `src/services/api.js`. When the FastAPI backend is ready:
1. Copy `.env.example` to `.env`.
2. Set `VITE_API_BASE_URL` to the backend URL.
3. Agree endpoint names and request/response schemas with the backend developer.
4. Replace demo data actions with API calls. The current interface does not claim that simulated scans or AI analysis are real security protection.

## Build for production
```bash
npm run build
npm run preview
```

## Pages
- Login and registration
- Dashboard
- Device overview and device details
- Security scan demo
- AI analysis demo
- Alerts management
- Lost device reporting
- Reports
- Settings

All data is sample/demo data stored in frontend state. Refreshing the browser resets changes.

## Reserved backend API integration structure

The project now includes `src/services/endpoints.js`,
`src/services/backendApi.js`, and `docs/BACKEND-INTEGRATION.md` as a
dedicated place for connecting the Python/FastAPI backend. These are
integration scaffolding and proposed routes, not a working backend.
Confirm the real API contract with the backend developer before wiring
the pages to these functions.
