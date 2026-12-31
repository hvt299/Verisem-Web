// An invitation opened before signing in: the login returns to it instead of the dashboard.
const KEY = 'verisem_pending_invite';

export const invitePath = (token: string) => `/invite?token=${encodeURIComponent(token)}`;

export const keepInvite = (token: string) => {
    try { sessionStorage.setItem(KEY, token); } catch { /* storage blocked: the person reopens the e-mail */ }
};

/** The token kept before signing in, once. */
export const takeInvite = (): string | null => {
    try {
        const token = sessionStorage.getItem(KEY);
        sessionStorage.removeItem(KEY);
        return token;
    } catch {
        return null;
    }
};
