'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Briefcase, Building2, CalendarClock, ClipboardCheck, CornerDownLeft, FileText, Loader2, MessageSquare, Newspaper, Receipt, Search, UserRound, X, type LucideIcon } from 'lucide-react';
import { actionsFor, pagesFor, roleGroup, type NavItem } from '@/constants/navigation';
import { ROUTES } from '@/constants/routes';
import { searchService, type SearchGroupKey, type SearchHit } from '@/features/search/search.service';
import { useDebounce } from '@/hooks/useDebounce';
import { currentLocale } from '@/lib/i18n-label';
import { readRecent, rememberRecent, type RecentItem } from '@/lib/recent-search';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { matches } from '@/utils/fold';
import { cn } from '@/utils/utils';

interface Entry extends RecentItem {
    icon: LucideIcon;
    note?: string;
}

const asked = (route: string, q: string) => `${route}?q=${encodeURIComponent(q)}`;

/** Where a result leads. The administrator's lists have no page of their own per record: they open filtered. */
const TARGET: Record<SearchGroupKey, { icon: LucideIcon; href: (hit: SearchHit) => string }> = {
    hr_jobs: { icon: Briefcase, href: hit => ROUTES.HR_JOB_DETAIL(hit.id) },
    candidates: { icon: UserRound, href: hit => `${ROUTES.HR_JOB_DETAIL(hit.job_id || '')}?candidate=${hit.id}` },
    interviews: { icon: CalendarClock, href: hit => `${ROUTES.HR_INTERVIEWS}?date=${encodeURIComponent(hit.at || '')}` },
    applications: { icon: ClipboardCheck, href: hit => asked(ROUTES.APPLICANT_APPLICATIONS, hit.title) },
    cvs: { icon: FileText, href: hit => asked(ROUTES.APPLICANT_CV_LIBRARY, hit.title) },
    jobs: { icon: Briefcase, href: hit => ROUTES.PUBLIC_JOB_DETAIL(hit.id) },
    public_companies: { icon: Building2, href: hit => ROUTES.PUBLIC_COMPANY_DETAIL(hit.id) },
    companies: { icon: Building2, href: hit => asked(ROUTES.ADMIN_COMPANIES, hit.title) },
    users: { icon: UserRound, href: hit => `${ROUTES.ADMIN_SETTINGS}?tab=admin&q=${encodeURIComponent(hit.title)}` },
    orders: { icon: Receipt, href: hit => asked(ROUTES.ADMIN_ORDERS, hit.id) },
    tickets: { icon: MessageSquare, href: hit => asked(ROUTES.ADMIN_SUPPORT_TICKETS, hit.subtitle || hit.title) },
    posts: { icon: Newspaper, href: hit => `${ROUTES.ADMIN_BLOGS}/${hit.id}` },
};

/** Search box over the page: pages, quick actions and the records the user may open. Ctrl+K. */
export default function QuickSearch({ onClose }: { onClose: () => void }) {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAuthStore(s => s.user);
    const listId = useId();
    const listRef = useRef<HTMLDivElement>(null);
    const [text, setText] = useState('');
    const [activeId, setActiveId] = useState<string | null>(null);
    const [recent] = useState(() => readRecent(user?.id));
    const query = text.trim();
    const settled = useDebounce(query, 250);
    const group = roleGroup(user?.role);

    // One cache entry per text: an answer that arrives late belongs to its own text and is not shown.
    const { data, isFetching, isError } = useQuery({
        queryKey: ['quick-search', user?.id, settled],
        queryFn: ({ signal }) => searchService.quick(settled, signal),
        enabled: settled.length >= 2,
        staleTime: 30_000,
        retry: false,
    });
    const isWaiting = query.length >= 2 && (settled !== query || isFetching);

    useEffect(() => {
        const before = document.activeElement as HTMLElement | null;
        const overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = overflow;
            before?.focus?.({ preventScroll: true });
        };
    }, []);

    const fromNav = (prefix: string) => (item: NavItem): Entry => ({ id: `${prefix}:${item.label}`, title: t(item.label), href: item.href, icon: item.icon, kind: prefix });
    const pages = pagesFor(user?.role).map(fromNav('page'));
    const actions = actionsFor(user?.role).map(fromNav('action'));
    const icons: Record<string, LucideIcon> = Object.fromEntries([
        ...Object.entries(TARGET).map(([key, target]) => [key, target.icon]),
        ...[...pages, ...actions].map(entry => [entry.id, entry.icon]),
    ]);

    const statusOf = (key: SearchGroupKey, hit: SearchHit) => {
        if (hit.at) return new Date(hit.at).toLocaleString(currentLocale(), { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
        return hit.status && (key === 'candidates' || key === 'applications') ? t(`common.application_status.${hit.status}`, undefined, '') : undefined;
    };

    const sections: { key: string; entries: Entry[] }[] = (query === '' ? [
        { key: 'recent', entries: recent.map(item => ({ ...item, icon: icons[item.id] || icons[item.kind] || FileText })) },
        { key: 'action', entries: actions },
        { key: 'page', entries: pages.slice(0, 6) },
    ] : [
        { key: 'page', entries: pages.filter(p => matches(p.title, query)).slice(0, 4) },
        { key: 'action', entries: actions.filter(a => matches(a.title, query)) },
        ...(settled === query && data ? data.map(found => ({
            key: found.key,
            entries: found.items.map(hit => ({
                id: `${found.key}:${hit.id}`, kind: found.key, title: hit.title, subtitle: hit.subtitle || undefined,
                href: TARGET[found.key].href(hit), icon: TARGET[found.key].icon, note: statusOf(found.key, hit),
            })),
        })) : []),
        // The search this box does not do itself: full-text over the public jobs, or the CV pool.
        ...(query.length >= 2 && group !== 'admin' ? [{ key: 'elsewhere', entries: [group === 'hr'
            ? { id: 'elsewhere', kind: 'elsewhere', title: t('search.in_pool', { text: query }), href: asked(ROUTES.HR_CANDIDATES, query), icon: Search }
            : { id: 'elsewhere', kind: 'elsewhere', title: t('search.in_jobs', { text: query }), href: `${ROUTES.PUBLIC_JOBS}?keyword=${encodeURIComponent(query)}`, icon: Search }] }] : []),
    ]).filter(section => section.entries.length > 0);

    const entries = sections.flatMap(section => section.entries);
    const found = entries.filter(entry => entry.kind !== 'elsewhere').length;
    const active = entries.find(entry => entry.id === activeId) || entries[0];
    const optionId = (entry?: Entry) => entry && `${listId}-${entries.indexOf(entry)}`;

    const move = (step: number) => {
        if (!entries.length) return;
        const next = entries[(entries.indexOf(active) + step + entries.length) % entries.length];
        setActiveId(next.id);
        listRef.current?.querySelector(`[data-entry="${entries.indexOf(next)}"]`)?.scrollIntoView({ block: 'nearest' });
    };

    const remember = (entry: Entry) => {
        if (entry.kind !== 'elsewhere' && entry.kind !== 'action') rememberRecent(user?.id, { id: entry.id, kind: entry.kind, title: entry.title, subtitle: entry.subtitle, href: entry.href });
        onClose();
    };

    const onKeyDown = (event: KeyboardEvent) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'Escape') { event.preventDefault(); onClose(); }
        else if (event.key === 'ArrowDown') { event.preventDefault(); move(1); }
        else if (event.key === 'ArrowUp') { event.preventDefault(); move(-1); }
        else if (event.key === 'Tab') event.preventDefault(); // one field: the results are reached with the arrows
        else if (event.key === 'Enter' && active) { event.preventDefault(); remember(active); router.push(active.href); }
    };

    return (
        <div className="fixed inset-0 z-260 m-0! flex justify-center bg-text/50 animate-in fade-in duration-150 dark:bg-background/80 sm:px-4 sm:pt-[12vh]" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
            <div role="dialog" aria-modal="true" aria-label={t('search.title')} onKeyDown={onKeyDown} className="flex h-dvh w-full flex-col overflow-hidden bg-surface text-text sm:h-auto sm:max-h-[70vh] sm:max-w-xl sm:self-start sm:rounded-2xl sm:border sm:border-border sm:shadow-dropdown">
                <div className="flex shrink-0 items-center gap-3 border-b border-border px-4">
                    {isWaiting ? <Loader2 className="h-4.5 w-4.5 shrink-0 animate-spin text-text-muted" aria-hidden="true" /> : <Search className="h-4.5 w-4.5 shrink-0 text-text-muted" aria-hidden="true" />}
                    <input
                        autoFocus
                        type="text"
                        role="combobox"
                        aria-expanded="true"
                        aria-controls={listId}
                        aria-activedescendant={optionId(active)}
                        aria-autocomplete="list"
                        aria-label={t('search.title')}
                        placeholder={t(`search.placeholder_${group}`)}
                        autoComplete="off"
                        spellCheck={false}
                        maxLength={80}
                        value={text}
                        onChange={e => { setText(e.target.value); setActiveId(null); }}
                        className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-text-subtle"
                    />
                    <button type="button" onClick={onClose} aria-label={t('contact.common.close')} className="-mr-2 rounded-lg p-2.5 text-text-muted hover:bg-surface-hover hover:text-text">
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div ref={listRef} id={listId} role="listbox" aria-label={t('search.results')} className="min-h-0 flex-1 overflow-y-auto p-2">
                    {sections.map(section => (
                        <div key={section.key} role="group" aria-label={t(`search.group.${section.key}`)} className="mb-1">
                            {section.key !== 'elsewhere' && <p className="px-3 pb-1 pt-2 text-xs font-semibold text-text-muted">{t(`search.group.${section.key}`)}</p>}
                            {section.entries.map(entry => {
                                const Icon = entry.icon;
                                const isActive = entry === active;
                                return (
                                    <Link
                                        key={entry.id}
                                        id={optionId(entry)}
                                        data-entry={entries.indexOf(entry)}
                                        role="option"
                                        aria-selected={isActive}
                                        tabIndex={-1}
                                        href={entry.href}
                                        onClick={e => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) remember(entry); }}
                                        onPointerMove={() => { if (!isActive) setActiveId(entry.id); }}
                                        className={cn('flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm', isActive && 'bg-surface-sunken')}
                                    >
                                        <Icon className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate font-medium">{entry.title}</span>
                                            {entry.subtitle && <span className="block truncate text-xs text-text-muted">{entry.subtitle}</span>}
                                        </span>
                                        {entry.note && <span className="shrink-0 text-xs text-text-muted">{entry.note}</span>}
                                        {isActive && <CornerDownLeft className="hidden h-3.5 w-3.5 shrink-0 text-text-muted sm:block" aria-hidden="true" />}
                                    </Link>
                                );
                            })}
                        </div>
                    ))}
                    <p role="status" className={cn('px-3 text-sm text-text-muted', query.length === 1 || isError || (query && !isWaiting && found === 0) ? 'py-6 text-center' : 'sr-only')}>
                        {query.length === 1 ? t('search.too_short') : isError ? t('search.error') : query && !isWaiting && found === 0 ? t('search.empty', { text: query }) : query && !isWaiting ? t('search.count', { count: found }) : ''}
                    </p>
                </div>

                <p className="hidden shrink-0 items-center gap-4 border-t border-border px-4 py-2 text-xs text-text-muted sm:flex">
                    <span>{t('search.hint_move')}</span><span>{t('search.hint_open')}</span><span>{t('search.hint_close')}</span>
                </p>
            </div>
        </div>
    );
}
