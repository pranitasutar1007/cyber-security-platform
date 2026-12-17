/**
 * Suggested FastAPI route map.
 * Confirm these paths with the backend developer before connecting the UI.
 */
export const API_ENDPOINTS = {
  auth: {
    register: "/api/auth/register",
    login: "/api/auth/login",
    me: "/api/auth/me",
    refresh: "/api/auth/refresh",
    logout: "/api/auth/logout"
  },
  dashboard: {
    summary: "/api/dashboard/summary",
    activity: "/api/dashboard/activity"
  },
  devices: {
    list: "/api/devices",
    detail: (deviceId) => `/api/devices/${deviceId}`,
    update: (deviceId) => `/api/devices/${deviceId}`,
    remove: (deviceId) => `/api/devices/${deviceId}`
  },
  security: {
    scan: "/api/security/scans",
    events: "/api/security/events"
  },
  alerts: {
    list: "/api/alerts",
    detail: (alertId) => `/api/alerts/${alertId}`,
    acknowledge: (alertId) => `/api/alerts/${alertId}/acknowledge`
  },
  lostDevices: {
    report: "/api/lost-devices",
    list: "/api/lost-devices"
  },
  reports: {
    list: "/api/reports",
    create: "/api/reports"
  },
  settings: {
    profile: "/api/settings/profile",
    preferences: "/api/settings/preferences"
  }
};
