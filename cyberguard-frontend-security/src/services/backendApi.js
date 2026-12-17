/**
 * Example API functions for the future Python/FastAPI backend.
 * These are intentionally separate from the demo UI until the backend
 * developer confirms the real routes and JSON request/response schemas.
 */
import { api } from "./api";
import { API_ENDPOINTS } from "./endpoints";

export const authApi = {
  login: (credentials) => api.post(API_ENDPOINTS.auth.login, credentials),
  register: (details) => api.post(API_ENDPOINTS.auth.register, details),
  currentUser: () => api.get(API_ENDPOINTS.auth.me),
  logout: () => api.post(API_ENDPOINTS.auth.logout, {})
};

export const devicesApi = {
  list: () => api.get(API_ENDPOINTS.devices.list),
  get: (deviceId) => api.get(API_ENDPOINTS.devices.detail(deviceId)),
  update: (deviceId, changes) =>
    api.patch(API_ENDPOINTS.devices.update(deviceId), changes),
  remove: (deviceId) => api.delete(API_ENDPOINTS.devices.remove(deviceId))
};

export const dashboardApi = {
  summary: () => api.get(API_ENDPOINTS.dashboard.summary),
  activity: () => api.get(API_ENDPOINTS.dashboard.activity)
};

export const alertsApi = {
  list: () => api.get(API_ENDPOINTS.alerts.list),
  acknowledge: (alertId) =>
    api.post(API_ENDPOINTS.alerts.acknowledge(alertId), {})
};

export const lostDevicesApi = {
  list: () => api.get(API_ENDPOINTS.lostDevices.list),
  report: (report) => api.post(API_ENDPOINTS.lostDevices.report, report)
};

export const reportsApi = {
  list: () => api.get(API_ENDPOINTS.reports.list),
  create: (reportOptions) =>
    api.post(API_ENDPOINTS.reports.create, reportOptions)
};
