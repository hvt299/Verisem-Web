import {
    BarChart2, Bookmark, Briefcase, Building2, CalendarClock, ClipboardCheck, CreditCard, FilePlus2, FileSignature, FileText, Flag, FolderOpen,
    Heart, HelpCircle, History, Home, LayoutDashboard, MailOpen, Map, MessageSquare, Newspaper, PenLine, Receipt, Search, Settings, ShieldCheck,
    Sliders, Star, Upload, UserPlus, Users, type LucideIcon,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { UserRole } from '@/types';

/**
 * The pages of each role, in one place: the sidebar, the quick search and the shortcuts all read
 * from here, so a page is never listed in one and missing from another.
 */
export interface NavItem {
    /** Key of the name in the locale files. */
    label: string;
    icon: LucideIcon;
    href: string;
    ownerOnly?: boolean;
    /** Lowest plan tier that opens the page: sets the highlight colour in the sidebar. */
    tier?: number;
}

export type RoleGroup = 'applicant' | 'hr' | 'admin';

export const roleGroup = (role?: string): RoleGroup =>
    role === UserRole.ADMIN ? 'admin' : role === UserRole.HR_OWNER || role === UserRole.HR_MEMBER ? 'hr' : 'applicant';

interface Navigation {
    main: NavItem[];
    /** Second part: advanced pages for HR, system pages for the administrator. */
    more: NavItem[];
    settings: NavItem;
    /** Reached from the account menu or the notification panel, not from the sidebar. */
    other: NavItem[];
    /** Things to do right away, offered by the quick search. */
    actions: NavItem[];
}

export const NAVIGATION: Record<RoleGroup, Navigation> = {
    applicant: {
        main: [
            { label: 'common.sidebar.applicant.dashboard', icon: LayoutDashboard, href: ROUTES.APPLICANT_DASHBOARD },
            { label: 'common.sidebar.applicant.cv_library', icon: FolderOpen, href: ROUTES.APPLICANT_CV_LIBRARY },
            { label: 'common.sidebar.applicant.cover_letters', icon: FileSignature, href: ROUTES.APPLICANT_COVER_LETTERS },
            { label: 'common.sidebar.applicant.applications', icon: FileText, href: ROUTES.APPLICANT_APPLICATIONS },
            { label: 'contact.nav.invitations', icon: MailOpen, href: ROUTES.APPLICANT_INVITATIONS },
            { label: 'common.sidebar.applicant.saved_jobs', icon: Bookmark, href: ROUTES.APPLICANT_SAVED_JOBS },
            { label: 'common.sidebar.applicant.saved_companies', icon: Heart, href: ROUTES.APPLICANT_SAVED_COMPANIES },
            { label: 'common.sidebar.applicant.self_score', icon: ClipboardCheck, href: ROUTES.APPLICANT_SELF_SCORE },
            { label: 'contact.account.title', icon: ShieldCheck, href: ROUTES.APPLICANT_ACCOUNT },
        ],
        more: [],
        settings: { label: 'common.sidebar.settings', icon: Settings, href: ROUTES.APPLICANT_PROFILE },
        other: [
            { label: 'common.nav.jobs', icon: Search, href: ROUTES.PUBLIC_JOBS },
            { label: 'common.nav.companies', icon: Building2, href: ROUTES.PUBLIC_COMPANIES },
            { label: 'common.header.app.billing', icon: CreditCard, href: ROUTES.APPLICANT_BILLING },
            { label: 'common.notifications.title', icon: MessageSquare, href: ROUTES.APPLICANT_NOTIFICATIONS },
        ],
        actions: [
            { label: 'search.action.upload_cv', icon: Upload, href: ROUTES.APPLICANT_CV_LIBRARY },
            { label: 'search.action.self_score', icon: ClipboardCheck, href: ROUTES.APPLICANT_SELF_SCORE },
        ],
    },
    hr: {
        main: [
            { label: 'common.sidebar.hr.dashboard', icon: LayoutDashboard, href: ROUTES.HR_DASHBOARD },
            { label: 'common.sidebar.hr.jobs', icon: Briefcase, href: ROUTES.HR_JOBS },
            { label: 'common.sidebar.hr.candidates', icon: Users, href: ROUTES.HR_CANDIDATES },
            { label: 'contact.nav.interviews', icon: CalendarClock, href: ROUTES.HR_INTERVIEWS },
            { label: 'common.sidebar.hr.talent', icon: Search, href: ROUTES.HR_TALENT_DISCOVERY, tier: 1 },
            { label: 'common.sidebar.hr.saved_profiles', icon: Bookmark, href: ROUTES.HR_SAVED_PROFILES },
        ],
        more: [{ label: 'common.sidebar.hr.analytics', icon: BarChart2, href: ROUTES.HR_ANALYTICS, ownerOnly: true, tier: 2 }],
        settings: { label: 'common.sidebar.settings', icon: Settings, href: ROUTES.HR_SETTINGS },
        other: [
            { label: 'common.header.app.billing', icon: CreditCard, href: ROUTES.HR_BILLING },
            { label: 'common.notifications.title', icon: MessageSquare, href: ROUTES.HR_NOTIFICATIONS },
        ],
        actions: [
            { label: 'search.action.new_job', icon: FilePlus2, href: ROUTES.HR_JOB_CREATE },
            { label: 'search.action.invite_member', icon: UserPlus, href: `${ROUTES.HR_SETTINGS}?tab=business`, ownerOnly: true },
        ],
    },
    admin: {
        main: [
            { label: 'common.sidebar.admin.dashboard', icon: LayoutDashboard, href: ROUTES.ADMIN_DASHBOARD },
            { label: 'common.sidebar.admin.companies', icon: Building2, href: ROUTES.ADMIN_COMPANIES },
            { label: 'common.sidebar.admin.jobs', icon: Briefcase, href: ROUTES.ADMIN_JOBS },
            { label: 'common.sidebar.admin.cvs', icon: FileText, href: ROUTES.ADMIN_CVS },
            { label: 'common.sidebar.admin.cover_letters', icon: FileSignature, href: ROUTES.ADMIN_COVER_LETTERS },
            { label: 'common.sidebar.admin.blogs', icon: Newspaper, href: ROUTES.ADMIN_BLOGS },
            { label: 'common.sidebar.admin.support', icon: MessageSquare, href: ROUTES.ADMIN_SUPPORT_TICKETS },
            { label: 'common.sidebar.admin.reports', icon: Flag, href: ROUTES.ADMIN_REPORTS },
        ],
        more: [
            { label: 'common.sidebar.admin.analytics', icon: BarChart2, href: ROUTES.ADMIN_ANALYTICS },
            { label: 'common.sidebar.admin.system_settings', icon: Sliders, href: ROUTES.ADMIN_SYSTEM_SETTINGS },
            { label: 'common.sidebar.admin.subscriptions', icon: CreditCard, href: ROUTES.ADMIN_SUBSCRIPTIONS },
            { label: 'contact.nav.orders', icon: Receipt, href: ROUTES.ADMIN_ORDERS },
            { label: 'common.sidebar.admin.skills', icon: Star, href: ROUTES.ADMIN_SKILLS },
            { label: 'common.sidebar.admin.units', icon: Map, href: ROUTES.ADMIN_UNITS },
            { label: 'common.sidebar.admin.audit_logs', icon: History, href: ROUTES.ADMIN_AUDIT_LOGS },
        ],
        settings: { label: 'common.sidebar.settings', icon: Settings, href: ROUTES.ADMIN_SETTINGS },
        other: [
            { label: 'common.sidebar.admin.users', icon: Users, href: `${ROUTES.ADMIN_SETTINGS}?tab=admin` },
            { label: 'common.notifications.title', icon: MessageSquare, href: ROUTES.ADMIN_NOTIFICATIONS },
        ],
        actions: [{ label: 'search.action.new_post', icon: PenLine, href: ROUTES.ADMIN_BLOG_NEW }],
    },
};

/** Shown at the foot of the sidebar for every role. */
export const FOOT_NAVIGATION: NavItem[] = [
    { label: 'common.sidebar.help', icon: HelpCircle, href: ROUTES.SUPPORT },
    { label: 'common.sidebar.home', icon: Home, href: ROUTES.HOME },
];

/** Every page the user may open, for the quick search. */
export const pagesFor = (role?: string): NavItem[] => {
    const nav = NAVIGATION[roleGroup(role)];
    return [...nav.main, ...nav.more, nav.settings, ...nav.other, ...FOOT_NAVIGATION].filter(item => !item.ownerOnly || role === UserRole.HR_OWNER);
};

export const actionsFor = (role?: string): NavItem[] =>
    NAVIGATION[roleGroup(role)].actions.filter(item => !item.ownerOnly || role === UserRole.HR_OWNER);
