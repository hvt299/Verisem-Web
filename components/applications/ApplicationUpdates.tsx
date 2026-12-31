'use client';

import { useState } from 'react';
import { CalendarPlus, ExternalLink, Loader2, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnDanger, btnPrimary, btnSecondary, btnSmall, inputClass, labelClass } from '@/components/ui/Dialog';
import { CandidateResponse, contactService, Offer } from '@/features/contact/contact.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError, downloadFile } from '@/utils/download';
import { formatCurrency, formatDate, formatDateTimeShort } from '@/utils/format';

interface Round {
    id: string;
    round_name: string;
    scheduled_time: string;
    status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
    location?: string | null;
    meeting_url?: string | null;
    message?: string | null;
    cancel_reason?: string | null;
    candidate_response?: CandidateResponse | null;
}

type Question =
    | { kind: 'reschedule_requested' | 'declined'; round: Round }
    | { kind: 'accept' | 'decline_offer' };

/** What the employer did with an application, and the applicant's answers. */
export default function ApplicationUpdates({ app, onChange, onOpenMessages, onReapply }: {
    app: any;
    onChange: (patch: Record<string, unknown>) => void;
    onOpenMessages: () => void;
    onReapply: () => void;
}) {
    const { t } = useTranslation();
    const [question, setQuestion] = useState<Question | null>(null);
    const [note, setNote] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [now] = useState(() => Date.now());

    const rounds: Round[] = app.interviews || [];
    const offer: Offer | null = app.offer_detail || null;
    const hasThread = app.can_message || app.message_count > 0;

    const ask = (q: Question) => { setNote(''); setQuestion(q); };

    const answerRound = async (round: Round, status: CandidateResponse['status'], text?: string) => {
        setIsSending(true);
        try {
            await contactService.answerInterview(round.id, status, text);
            onChange({ interviews: rounds.map(r => r.id === round.id ? { ...r, candidate_response: { status, note: text || null, at: new Date().toISOString() } } : r) });
            toast.success(t('contact.app.answered'));
            setQuestion(null);
        } catch (e) {
            toast.error(apiError(e, t('contact.app.answer_error')));
        } finally {
            setIsSending(false);
        }
    };

    const answerOffer = async (accept: boolean) => {
        setIsSending(true);
        try {
            await contactService.answerOffer(app.id, accept, note.trim() || undefined);
            onChange({ offer_detail: { ...offer, response: accept ? 'accepted' : 'declined', response_note: note.trim() || null } });
            toast.success(t('contact.app.answered'));
            setQuestion(null);
        } catch (e) {
            toast.error(apiError(e, t('contact.app.answer_error')));
        } finally {
            setIsSending(false);
        }
    };

    const submit = () => {
        if (!question) return;
        if (!('round' in question)) return answerOffer(question.kind === 'accept');
        if (question.kind === 'reschedule_requested' && !note.trim()) return toast.error(t('contact.app.reschedule_required'));
        return answerRound(question.round, question.kind, note.trim() || undefined);
    };

    const nudge = async () => {
        setIsSending(true);
        try {
            await contactService.nudge(app.id);
            onChange({ can_nudge: false, nudged_at: new Date().toISOString() });
            toast.success(t('contact.app.nudge_done'));
        } catch (e) {
            toast.error(apiError(e, t('contact.app.nudge_error')));
        } finally {
            setIsSending(false);
        }
    };

    const roundCard = (r: Round) => {
        const canAnswer = r.status === 'scheduled' && new Date(r.scheduled_time).getTime() > now;
        const answer = r.candidate_response?.status;
        return (
            <li key={r.id} className="space-y-1.5 border-t border-border pt-3 text-sm text-text">
                <p className="font-semibold">{t('contact.app.interview_round', { round: r.round_name, time: formatDateTimeShort(r.scheduled_time) })}</p>
                {r.status !== 'scheduled' && <p className="text-text-muted">{t(`contact.app.round_${r.status}`)}</p>}
                {r.status === 'cancelled' && r.cancel_reason && (
                    <p className="wrap-break-word">{t('contact.app.cancel_reason', { reason: t(`contact.interview.cancel_codes.${r.cancel_reason}`, undefined, r.cancel_reason) })}</p>
                )}
                {r.status === 'scheduled' && (
                    <>
                        {r.location && <p className="wrap-break-word text-text-muted">{r.location}</p>}
                        {r.message && <p className="wrap-break-word whitespace-pre-line">{r.message}</p>}
                        {answer && <p className="text-text-muted">{t('contact.app.your_answer', { answer: t(`contact.interview.answer_${answer}`) })}</p>}
                        <div className="flex flex-wrap gap-2 pt-1">
                            {r.meeting_url && /^https?:\/\//i.test(r.meeting_url) && (
                                <a href={r.meeting_url} target="_blank" rel="noopener noreferrer" className={btnSmall}><ExternalLink className="h-3.5 w-3.5" /> {t('contact.app.join')}</a>
                            )}
                            {canAnswer && (
                                <>
                                    <button type="button" onClick={() => downloadFile({ url: `/apply/interviews/${r.id}/calendar.ics` }, t('contact.download.error'))} className={btnSmall}>
                                        <CalendarPlus className="h-3.5 w-3.5" /> {t('contact.app.calendar')}
                                    </button>
                                    {answer !== 'confirmed' && <button type="button" disabled={isSending} onClick={() => answerRound(r, 'confirmed')} className={btnSmall}>{t('contact.app.confirm')}</button>}
                                    <button type="button" disabled={isSending} onClick={() => ask({ kind: 'reschedule_requested', round: r })} className={btnSmall}>{t('contact.app.reschedule')}</button>
                                    {answer !== 'declined' && <button type="button" disabled={isSending} onClick={() => ask({ kind: 'declined', round: r })} className={btnSmall}>{t('contact.app.decline')}</button>}
                                </>
                            )}
                        </div>
                    </>
                )}
            </li>
        );
    };

    // Sorted by time: after applying again, `applied_at` is later than the withdrawal.
    const history: { at: string; text: string }[] = [
        { at: app.applied_at, text: t('contact.app.timeline_applied') },
        ...(app.status_history || []).map((h: any) => ({ at: h.changed_at, text: t(`common.application_status.${h.to_status}`) })),
    ].filter(h => h.at).sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());

    return (
        <div className="mt-4 space-y-4">
            {offer && (app.status === 'offered' || offer.response) && (
                <section className="space-y-1.5 rounded-lg border border-border p-3 text-sm text-text">
                    <h3 className="font-semibold">{t('contact.app.offer_title')}</h3>
                    <p className="text-base font-semibold tabular-nums">{formatCurrency(offer.offered_salary)} {offer.currency}</p>
                    {offer.start_date && <p className="text-text-muted">{t('contact.app.offer_start', { date: formatDate(offer.start_date) })}</p>}
                    {offer.respond_by && !offer.response && <p className="text-text-muted">{t('contact.app.offer_respond_by', { date: formatDate(offer.respond_by) })}</p>}
                    {offer.note && <p className="wrap-break-word whitespace-pre-line">{offer.note}</p>}
                    {offer.response ? (
                        <p className="font-semibold">{t(`contact.app.offer_${offer.response}`)}</p>
                    ) : app.status === 'offered' && (
                        <div className="flex flex-wrap gap-2 pt-1">
                            <button type="button" onClick={() => ask({ kind: 'accept' })} className={btnPrimary}>{t('contact.app.offer_accept')}</button>
                            <button type="button" onClick={() => ask({ kind: 'decline_offer' })} className={btnSecondary}>{t('contact.app.offer_decline')}</button>
                        </div>
                    )}
                </section>
            )}

            {rounds.length > 0 && <ul className="space-y-3">{rounds.map(roundCard)}</ul>}

            {hasThread && (
                <button type="button" onClick={onOpenMessages} className={btnSmall}>
                    <MessageSquare className="h-3.5 w-3.5" /> {t('contact.app.messages')}
                    {app.unread_messages > 0 && <span className="rounded bg-primary-600 px-1.5 py-0.5 text-white">{t('contact.app.unread', { count: app.unread_messages })}</span>}
                </button>
            )}

            {(app.can_nudge || app.nudged_at) && app.waiting_days != null && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-text-muted">
                    <span>{app.can_nudge ? t('contact.app.waiting', { days: app.waiting_days }) : t('contact.app.nudged_on', { date: formatDate(app.nudged_at) })}</span>
                    {app.can_nudge && <button type="button" onClick={nudge} disabled={isSending} className={btnSmall}>{t('contact.app.nudge')}</button>}
                </div>
            )}

            {app.can_reapply && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-text-muted">
                    <span className="flex-1">{t('contact.app.reapply_hint')}</span>
                    <button type="button" onClick={onReapply} className={btnSmall}>{t('contact.app.reapply')}</button>
                </div>
            )}

            {history.length > 1 && (
                <details className="text-sm">
                    <summary className="cursor-pointer font-semibold text-text-muted hover:text-text">{t('contact.app.timeline')}</summary>
                    <ol className="mt-2 space-y-1 border-l border-border pl-3 text-text-muted">
                        {history.map((h, i) => <li key={i}>{formatDateTimeShort(h.at)}: {h.text}</li>)}
                    </ol>
                </details>
            )}

            {question && (
                <Dialog onClose={() => { if (!isSending) setQuestion(null); }}
                    title={t({ reschedule_requested: 'contact.app.reschedule', declined: 'contact.app.decline', accept: 'contact.app.offer_accept', decline_offer: 'contact.app.offer_decline' }[question.kind])}
                    subtitle={app.job_title} footer={
                        <>
                            <button type="button" onClick={() => setQuestion(null)} disabled={isSending} className={btnSecondary}>{t('contact.common.cancel')}</button>
                            <button type="button" onClick={submit} disabled={isSending} className={question.kind === 'declined' || question.kind === 'decline_offer' ? btnDanger : btnPrimary}>
                                {isSending && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.app.answer_send')}
                            </button>
                        </>
                    }>
                    {question.kind === 'accept' && <p className="mb-4 text-sm">{t('contact.app.offer_accept_confirm')}</p>}
                    <label htmlFor="answer-note" className={labelClass}>{t('contact.app.answer_note')}</label>
                    <textarea id="answer-note" rows={3} maxLength={500} value={note} onChange={e => setNote(e.target.value)} className={`${inputClass} resize-none`}
                        placeholder={t(question.kind === 'reschedule_requested' ? 'contact.app.reschedule_placeholder' : 'contact.app.decline_placeholder')} />
                </Dialog>
            )}
        </div>
    );
}
