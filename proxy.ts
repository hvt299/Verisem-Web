import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { UserRole } from '@/types';

function decodeJWT(token: string) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (e) {
        return null;
    }
}

// SEC-03: the browser calls the API on this site's own origin (/api/v1/*) and this proxy
// forwards to the backend. The backend's httpOnly "token" cookie is therefore first-party:
// JavaScript cannot read it, and this proxy can still read it for page routing.
const BACKEND_ORIGIN = (process.env.BACKEND_ORIGIN || 'http://localhost:8000').replace(/\/+$/, '');

function proxyToBackend(request: NextRequest) {
    const target = new URL(request.nextUrl.pathname + request.nextUrl.search, BACKEND_ORIGIN);
    const headers = new Headers(request.headers);
    // Every call reaches the backend from this proxy's address, so pass the browser's IP for
    // rate limiting, signed with the shared secret. Values sent by the browser are dropped.
    headers.delete('x-verisem-client-ip');
    headers.delete('x-verisem-proxy-key');
    const secret = process.env.PROXY_SHARED_SECRET;
    const clientIp = request.headers.get('x-real-ip')
        || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
    if (secret && clientIp) {
        headers.set('x-verisem-client-ip', clientIp);
        headers.set('x-verisem-proxy-key', secret);
    }
    return NextResponse.rewrite(target, { request: { headers } });
}

// Next 16 renamed the middleware file convention to proxy (P3-1d); it runs on the Node.js runtime.
export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    if (pathname === '/api/v1' || pathname.startsWith('/api/v1/')) {
        return proxyToBackend(request);
    }

    const token = request.cookies.get('token')?.value;

    const authRoutes = ['/login', '/register', '/reset-password', '/forgot-password', '/verify'];

    const isAuthRoute = authRoutes.some(r => pathname === r || pathname.startsWith(`${r}?`));
    const isAdminRoute = pathname.startsWith('/admin');
    const isHrRoute = pathname.startsWith('/hr');
    const isApplicantRoute = pathname.startsWith('/applicant');

    const isProtected = isAdminRoute || isHrRoute || isApplicantRoute;

    const payload = token ? decodeJWT(token) : null;
    // Only access tokens count (SEC-04); tokens issued before that change have no `typ`.
    // The signature is checked by the API, this is only for routing.
    const isTokenValid = !!payload && payload.typ === 'access' && (!payload.exp || payload.exp * 1000 > Date.now());

    // Token hỏng hoặc hết hạn: xoá cookie và coi như chưa đăng nhập,
    // tránh vào trang bảo vệ rồi mới bị API trả 401 liên tục
    if (token && !isTokenValid) {
        const response = isProtected
            ? NextResponse.redirect(new URL('/login', request.url))
            : NextResponse.next();
        response.cookies.delete('token');
        return response;
    }

    if (isProtected && !token) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    if (token) {
        const role = payload?.role || UserRole.APPLICANT;

        if (isAuthRoute) {
            if (role === UserRole.ADMIN) return NextResponse.redirect(new URL('/admin/dashboard', request.url));
            if (role === UserRole.HR_OWNER || role === UserRole.HR_MEMBER) return NextResponse.redirect(new URL('/hr/dashboard', request.url));
            return NextResponse.redirect(new URL('/applicant/dashboard', request.url));
        }

        if (role === UserRole.ADMIN) {
            if (isHrRoute || isApplicantRoute) {
                return NextResponse.redirect(new URL('/admin/dashboard', request.url));
            }
            return NextResponse.next();
        }

        if (role === UserRole.HR_OWNER || role === UserRole.HR_MEMBER) {
            if (isAdminRoute || isApplicantRoute) {
                return NextResponse.redirect(new URL('/hr/dashboard', request.url));
            }
            return NextResponse.next();
        }

        if (role === UserRole.APPLICANT) {
            if (isAdminRoute || isHrRoute) {
                return NextResponse.redirect(new URL('/applicant/dashboard', request.url));
            }
            return NextResponse.next();
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/api/v1/:path*', '/((?!api|_next/static|_next/image|favicon.ico).*)'],
};