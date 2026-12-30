'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog from '@/components/ui/Dialog';
import { contactService, StatusHistory } from '@/features/contact/contact.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';
import { formatDateTimeShort } from '@/utils/format';

/** Who changed the status of an application, when and why. */
export default function HistoryModal({ applicationId, name, onClose }: { applicationId: string; name: string; onClose: () => void }) {
    const { t } = useTranslation();
    const [data, setData] = useState<StatusHistory | null>(null);

    useEffect(() => {
        contactService.history(applicationId).then(setData).catch(e => {
            toast.error(apiError(e, t('contact.history.load_error')));
            onClose();
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [applicationId]);

    const status = (id: string) => t(`common.application_status.${id}`);

    return (
        <Dialog title={t('contact.history.title')} subtitle={name} onClose={onClose}>
            {!data ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary-600 dark:text-primary-400" /></div> : (
                <ol className="space-y-4 border-l border-border pl-4 text-sm">
                    <li>
                        <p className="font-semibold">{t('contact.history.applied')}</p>
                        <p className="text-xs text-text-muted">{data.applied_at ? formatDateTimeShort(data.applied_at) : ''}</p>
                    </li>
                    {data.viewed_at && (
                        <li>
                            <p className="font-semibold">{t('contact.history.viewed')}</p>
                            <p className="text-xs text-text-muted">{formatDateTimeShort(data.viewed_at)}</p>
                        </li>
                    )}
                    {data.history.map((h, i) => (
                        <li key={i}>
                            <p className="font-semibold">{status(h.from_status)} → {status(h.to_status)}</p>
                            <p className="text-xs text-text-muted">{h.by} · {formatDateTimeShort(h.at)}</p>
                            {h.reason && <p className="mt-1">{t('contact.history.reason', { reason: h.reason })}</p>}
                        </li>
                    ))}
                </ol>
            )}
        </Dialog>
    );
}
