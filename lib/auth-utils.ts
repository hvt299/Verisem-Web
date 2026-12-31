import axios from 'axios';
import { ROUTES } from '@/constants/routes';
import { API_BASE_URL } from './api-base';
import { RECENT_KEY } from './recent-search';

// SEC-03: the session lives only in the API's httpOnly cookie, which JavaScript can neither
// read nor delete. This clears what the browser side may still hold from older versions.
export const clearAllAuthData = () => {
    if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('auth');
        localStorage.removeItem(RECENT_KEY);

        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
        sessionStorage.removeItem('auth');
    }
};

// Ask the API to delete the httpOnly cookie (and revoke the token if it is still valid).
// Plain axios, not apiClient, so a failure here never re-enters the 401 handler.
export const clearServerSession = async () => {
    try {
        await axios.post(`${API_BASE_URL}/auth/logout`, null, { withCredentials: true });
    } catch {
        // network error: nothing more to do on the client
    }
};

export const forceLogoutAllUsers = async () => {
    clearAllAuthData();
    await clearServerSession();

    if (typeof window !== 'undefined') {
        window.location.href = ROUTES.LOGIN;
    }
};
