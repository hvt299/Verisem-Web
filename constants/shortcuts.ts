import { ROUTES } from '@/constants/routes';
import type { RoleGroup } from '@/constants/navigation';

/**
 * Every keyboard shortcut of the app. The listener and the "Phím tắt" panel both read this list:
 * a key that is not here does not exist. No key may delete, reject or close anything.
 */
export interface Shortcut {
    id: string;
    /** `KeyboardEvent.key` values, pressed one after the other. */
    keys: string[];
    /** With Ctrl (or ⌘ on a Mac): the only kind that also works while typing. */
    ctrl?: boolean;
    area: 'general' | 'go' | 'schedule' | 'candidates';
    /** Left out: every role. */
    role?: RoleGroup;
    /** Opens this page. Without it, the page that owns the action registers a handler (useShortcut). */
    href?: string;
}

export const SHORTCUTS: Shortcut[] = [
    { id: 'search', keys: ['k'], ctrl: true, area: 'general' },
    { id: 'focus_search', keys: ['/'], area: 'general' },
    { id: 'help', keys: ['?'], area: 'general' },
    { id: 'sidebar', keys: ['['], area: 'general' },
    { id: 'new_job', keys: ['n'], area: 'general', role: 'hr', href: ROUTES.HR_JOB_CREATE },
    { id: 'new_post', keys: ['n'], area: 'general', role: 'admin', href: ROUTES.ADMIN_BLOG_NEW },

    { id: 'go_dashboard', keys: ['g', 'd'], area: 'go', role: 'hr', href: ROUTES.HR_DASHBOARD },
    { id: 'go_jobs', keys: ['g', 'j'], area: 'go', role: 'hr', href: ROUTES.HR_JOBS },
    { id: 'go_candidates', keys: ['g', 'c'], area: 'go', role: 'hr', href: ROUTES.HR_CANDIDATES },
    { id: 'go_interviews', keys: ['g', 'i'], area: 'go', role: 'hr', href: ROUTES.HR_INTERVIEWS },

    { id: 'go_dashboard', keys: ['g', 'd'], area: 'go', role: 'applicant', href: ROUTES.APPLICANT_DASHBOARD },
    { id: 'go_find_jobs', keys: ['g', 'j'], area: 'go', role: 'applicant', href: ROUTES.PUBLIC_JOBS },
    { id: 'go_cvs', keys: ['g', 'c'], area: 'go', role: 'applicant', href: ROUTES.APPLICANT_CV_LIBRARY },
    { id: 'go_applications', keys: ['g', 'a'], area: 'go', role: 'applicant', href: ROUTES.APPLICANT_APPLICATIONS },
    { id: 'go_invitations', keys: ['g', 'i'], area: 'go', role: 'applicant', href: ROUTES.APPLICANT_INVITATIONS },

    { id: 'go_dashboard', keys: ['g', 'd'], area: 'go', role: 'admin', href: ROUTES.ADMIN_DASHBOARD },
    { id: 'go_jobs', keys: ['g', 'j'], area: 'go', role: 'admin', href: ROUTES.ADMIN_JOBS },
    { id: 'go_companies', keys: ['g', 'c'], area: 'go', role: 'admin', href: ROUTES.ADMIN_COMPANIES },
    { id: 'go_orders', keys: ['g', 'o'], area: 'go', role: 'admin', href: ROUTES.ADMIN_ORDERS },
    { id: 'go_posts', keys: ['g', 'b'], area: 'go', role: 'admin', href: ROUTES.ADMIN_BLOGS },

    { id: 'week_prev', keys: ['ArrowLeft'], area: 'schedule', role: 'hr' },
    { id: 'week_next', keys: ['ArrowRight'], area: 'schedule', role: 'hr' },
    { id: 'week_today', keys: ['t'], area: 'schedule', role: 'hr' },

    { id: 'row_next', keys: ['j'], area: 'candidates', role: 'hr' },
    { id: 'row_prev', keys: ['k'], area: 'candidates', role: 'hr' },
    // Handled by the focused row itself, so Enter keeps its normal meaning everywhere else.
    { id: 'row_open', keys: ['Enter'], area: 'candidates', role: 'hr' },
];

export const shortcutsFor = (group: RoleGroup) => SHORTCUTS.filter(s => !s.role || s.role === group);

const isMac = () => typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.platform);
const NAMES: Record<string, string> = { ArrowLeft: '←', ArrowRight: '→' };

/** ["Ctrl", "K"], ["G", "D"], ["←"] */
export const keyNames = (shortcut: Pick<Shortcut, 'keys' | 'ctrl'>): string[] =>
    [...(shortcut.ctrl ? [isMac() ? '⌘' : 'Ctrl'] : []), ...shortcut.keys.map(key => NAMES[key] || (key.length === 1 ? key.toUpperCase() : key))];
