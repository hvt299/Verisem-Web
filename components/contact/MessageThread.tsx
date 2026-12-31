'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Loader2, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, inputClass } from '@/components/ui/Dialog';
import TemplatePicker from '@/components/contact/TemplatePicker';
import { contactService, ThreadMessage } from '@/features/contact/contact.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';
import { formatDateTimeShort } from '@/utils/format';
import { RowListSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';
import { useLoadState } from '@/hooks/useLoadState';

const REFRESH_MS = 20_000;

/** Messages between HR and an applicant about one application. Opening it marks them as read. */
export default function MessageThread({ side, applicationId, name, jobTitle, onClose, onRead }: {
    side: 'hr' | 'applicant';
    applicationId: string;
    name: string;
    jobTitle?: string;
    onClose: () => void;
    onRead?: (count: number) => void;
}) {
    const { t } = useTranslation();
    const [messages, setMessages] = useState<ThreadMessage[] | null>(null);
    const [canWrite, setCanWrite] = useState(false);
    const [text, setText] = useState('');
    const [isSending, setIsSending] = useState(false);
    const { hasError, setHasError, attempt, retry } = useLoadState();
    const bottom = useRef<HTMLDivElement>(null);
    const report = useRef(onRead);
    useEffect(() => { report.current = onRead; });

    const load = useCallback(async (quiet = false) => {
        try {
            const res = await contactService.messages(side, applicationId);
            setMessages(res.data);
            setCanWrite(res.can_write);
            report.current?.(res.data.length);
        } catch {
            if (quiet) return;
            setHasError(true);
        }
    }, [side, applicationId, setHasError]);

    useEffect(() => {
        load();
        const timer = setInterval(() => load(true), REFRESH_MS);
        return () => clearInterval(timer);
    }, [load, attempt]);

    const count = messages?.length ?? 0;
    useEffect(() => { bottom.current?.scrollIntoView({ block: 'end' }); }, [count]);

    const send = async (e: FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;
        setIsSending(true);
        try {
            await contactService.sendMessage(side, applicationId, text.trim());
            setText('');
            await load();
        } catch (err) {
            toast.error(apiError(err, t('contact.messages.send_error')));
        } finally {
            setIsSending(false);
        }
    };

    const blocked = t(side === 'hr' ? 'contact.messages.hr_blocked' : 'contact.messages.applicant_blocked');

    return (
        <Dialog title={t('contact.messages.title')} subtitle={name} onClose={onClose}>
            {messages === null ? (
                hasError ? <LoadError compact onRetry={retry} /> : <RowListSkeleton bare items={4} />
            ) : (
                <>
                    <div className="space-y-3">
                        {count === 0 && <p className="py-6 text-center text-sm text-text-muted">{canWrite ? t('contact.messages.empty') : blocked}</p>}
                        {messages.map(m => (
                            <div key={m.id} className={`flex ${m.mine ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] rounded-lg border px-3 py-2 text-sm ${m.mine ? 'border-primary-600 bg-primary-600 text-white' : 'border-border bg-surface-hover text-text'}`}>
                                    <p className="wrap-break-word whitespace-pre-line">{m.text}</p>
                                    <p className={`mt-1 text-xs ${m.mine ? 'text-white' : 'text-text-muted'}`}>
                                        {m.sender_name ? `${m.sender_name} · ` : ''}{formatDateTimeShort(m.at)}
                                    </p>
                                </div>
                            </div>
                        ))}
                        <div ref={bottom} />
                    </div>
                    {canWrite ? (
                        <form onSubmit={send} className="mt-4 border-t border-border pt-4">
                            <label htmlFor="thread-text" className="sr-only">{t('contact.messages.placeholder')}</label>
                            {side === 'hr' && <TemplatePicker kind="message" value={text} onChange={setText} maxLength={2000} candidateName={name} jobTitle={jobTitle} />}
                            <textarea id="thread-text" rows={3} maxLength={2000} value={text} onChange={e => setText(e.target.value)}
                                placeholder={t('contact.messages.placeholder')} className={`${inputClass} resize-none`} />
                            <div className="mt-2 flex items-center justify-between gap-3">
                                <span className="text-xs text-text-muted">{t(side === 'hr' ? 'contact.messages.hr_hint' : 'contact.messages.applicant_hint')}</span>
                                <button type="submit" disabled={isSending || !text.trim()} className={btnPrimary}>
                                    {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {t('contact.messages.send')}
                                </button>
                            </div>
                        </form>
                    ) : count > 0 && <p className="mt-4 border-t border-border pt-3 text-xs text-text-muted">{blocked}</p>}
                </>
            )}
        </Dialog>
    );
}
