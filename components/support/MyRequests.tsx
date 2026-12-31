'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import apiClient from '@/lib/api-client';
import { useTranslation } from '@/store/useLanguageStore';
import { formatDate } from '@/utils/format';
import { RowListSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';

interface Ticket { id: string; ticket_number: string; subject: string; status: string; reply_message?: string | null; created_at: string }
interface Report { id: string; target_type: string; reason: string; status: string; created_at: string }

/** The user's own support tickets and reports with their outcome. `refreshKey` changes after a new ticket. */
export default function MyRequests({ refreshKey }: { refreshKey?: string }) {
    const { t } = useTranslation();
    const [tickets, setTickets] = useState<Ticket[] | null>(null);
    const [reports, setReports] = useState<Report[]>([]);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const section = useRef<HTMLElement>(null);
    const loaded = tickets !== null;

    useEffect(() => {
        Promise.all([apiClient.get('/system/support-tickets/mine'), apiClient.get('/system/reports/mine')])
            .then(([a, b]) => { setTickets(a.data.data || []); setReports(b.data.data || []); setFailed(false); })
            .catch(() => { setTickets(prev => prev ?? []); setFailed(true); });
    }, [refreshKey, attempt]);

    // The section appears after sign-in is known, too late for the browser's own jump to #my-requests.
    useEffect(() => {
        if (loaded && window.location.hash === '#my-requests') section.current?.scrollIntoView();
    }, [loaded]);

    const row = (id: string, title: string, status: string, date: string, extra?: ReactNode) => (
        <li key={id} className="px-4 py-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="wrap-break-word font-semibold">{title}</p>
                <p className="text-text-muted">{status} · {formatDate(date)}</p>
            </div>
            {extra}
        </li>
    );
    const list = (heading: string, rows: ReactNode[]) => (
        <div>
            <h3 className="mb-2 text-sm font-semibold">{heading}</h3>
            {rows.length ? <ul className="divide-y divide-border rounded-lg border border-border bg-surface text-sm">{rows}</ul>
                : <p className="text-sm text-text-muted">{t('contact.requests.none')}</p>}
        </div>
    );

    return (
        <section id="my-requests" ref={section} className="mb-16 scroll-mt-28 text-text">
            <h2 className="mb-4 text-xl font-semibold">{t('contact.requests.title')}</h2>
            {!loaded ? <RowListSkeleton items={3} /> : failed ? <LoadError compact onRetry={() => setAttempt(n => n + 1)} /> : (
                <div className="grid gap-6 lg:grid-cols-2">
                    {list(t('contact.requests.tickets'), tickets.map(x => row(x.id, `#${x.ticket_number} ${x.subject}`, t(`contact.requests.ticket_status.${x.status}`), x.created_at,
                        x.reply_message && <p className="mt-1 wrap-break-word whitespace-pre-line">{t('contact.requests.answer', { text: x.reply_message })}</p>)))}
                    {list(t('contact.requests.reports'), reports.map(x => row(x.id, `${t(`contact.requests.target.${x.target_type}`)}: ${x.reason}`,
                        t(`contact.requests.report_status.${x.status}`), x.created_at)))}
                </div>
            )}
        </section>
    );
}
