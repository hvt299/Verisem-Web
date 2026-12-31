import axios from 'axios';
import toast from 'react-hot-toast';
import { clearAllAuthData, clearServerSession } from './auth-utils';
import { ROUTES } from '../constants/routes';
import { API_BASE_URL } from './api-base';
import { tr } from './i18n-label';

// SEC-03: same-origin calls through the Next.js proxy (proxy.ts). The session is the
// backend's httpOnly cookie, sent by the browser automatically; no token is kept in JS.
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Response Interceptor: Xử lý lỗi toàn cục (Global Error Handling)
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        // Bỏ qua nếu là request từ Server Side (Next.js)
        if (typeof window === 'undefined') return Promise.reject(error);

        // A file download (responseType "blob") gets its JSON error as a blob: read it here once
        if (error.response?.data instanceof Blob) {
            try { error.response.data = JSON.parse(await error.response.data.text()); } catch { /* not JSON */ }
        }

        const status = error.response?.status;
        const errorDetail = error.response?.data?.detail;

        // Trích xuất message an toàn từ FastAPI
        const errorMessage = typeof errorDetail === 'string'
            ? errorDetail
            : (Array.isArray(errorDetail) ? errorDetail[0]?.msg : null);

        if (status === 401) {
            const url: string = error.config?.url || '';
            const isLoginAttempt = ['/auth/login', '/auth/google', '/auth/linkedin'].some(p => url.includes(p));
            clearAllAuthData();
            // A rejected session cookie (expired, revoked, issued before SEC-04) is httpOnly, so
            // only the API can delete it. Without this, proxy.ts would keep sending the user
            // from /login back to the dashboard.
            if (!isLoginAttempt) await clearServerSession();
            // Bỏ qua chuyển hướng nếu đang kiểm tra phiên (/auth/me) hoặc người dùng đang ở các trang công khai (public)
            const isAuthCheck = url.includes('/auth/me');
            const pathname = window.location.pathname;
            const isProtectedPage = pathname.startsWith('/admin') || pathname.startsWith('/hr') || pathname.startsWith('/applicant');

            if (!isAuthCheck && isProtectedPage && !pathname.includes(ROUTES.LOGIN)) {
                toast.error(tr('common.api_errors.session_expired'));
                window.location.href = ROUTES.LOGIN;
            }
        }
        else if (status === 403) {
            toast.error(errorMessage || tr('common.api_errors.forbidden'));
        }
        else if (status === 402) {
            toast.error(errorMessage || tr('common.api_errors.payment_required'));
        }
        else if (status === 429) {
            toast.error(tr('common.api_errors.too_many_requests'));
        }
        else if (status >= 500) {
            toast.error(tr('common.api_errors.server_error'), { id: 'server_error' }); // one message, however many requests failed
        }
        else if (!error.response) {
            toast.error(tr('common.api_errors.network_error'), { id: 'network_error' });
        }

        return Promise.reject(error);
    }
);

export default apiClient;