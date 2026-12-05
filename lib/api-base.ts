// SEC-03: the API is always reached on this site's own origin; middleware.ts proxies
// /api/v1/* to BACKEND_ORIGIN. A cross-site API URL would make the session cookie third-party.
export const API_BASE_URL = '/api/v1';
