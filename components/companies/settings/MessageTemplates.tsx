'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary, btnSmall, inputClass, labelClass } from '@/components/ui/Dialog';
import { MessageTemplate, TEMPLATE_KINDS, TemplateKind, workspaceService } from '@/features/workspace/workspace.service';
import { useWorkspace, WORKSPACE_KEY } from '@/features/workspace/useWorkspace';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';
import { RowListSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';

type Draft = { id?: string; name: string; kind: TemplateKind; body: string };
const WORDS = ['ten', 'vi_tri', 'cong_ty'];

/** Messages the whole HR team reuses. Everyone adds; the author or the Owner changes and deletes. */
export default function MessageTemplates() {
    const { t } = useTranslation();
    const { data, isLoading, isError, refetch } = useWorkspace();
    const client = useQueryClient();
    const [draft, setDraft] = useState<Draft | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const templates = data?.message_templates || [];

    const run = async (action: () => Promise<{ message: string }>) => {
        setIsSaving(true);
        try {
            toast.success((await action()).message);
            await client.invalidateQueries({ queryKey: WORKSPACE_KEY });
            setDraft(null);
        } catch (e) {
            toast.error(apiError(e, t('contact.templates.error')));
        } finally {
            setIsSaving(false);
        }
    };

    const save = () => {
        if (!draft?.name.trim() || !draft.body.trim()) return toast.error(t('contact.templates.required'));
        run(() => workspaceService.saveTemplate({ name: draft.name, kind: draft.kind, body: draft.body }, draft.id));
    };
    const remove = (m: MessageTemplate) => {
        if (window.confirm(t('contact.templates.delete_confirm', { name: m.name }))) run(() => workspaceService.deleteTemplate(m.id));
    };

    return (
        <section className="rounded-lg border border-border bg-surface p-6 text-text">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                    <h2 className="text-lg font-semibold">{t('contact.templates.title')}</h2>
                    <p className="mt-1 max-w-prose text-sm text-text-muted">{t('contact.templates.hint')}</p>
                </div>
                <button type="button" onClick={() => setDraft({ name: '', kind: 'message', body: '' })} className={btnPrimary}><Plus className="h-4 w-4" /> {t('contact.templates.add')}</button>
            </div>
            {isLoading ? <RowListSkeleton items={4} className="mt-6" />
                : isError ? <LoadError compact onRetry={refetch} className="mt-6" />
                : templates.length === 0 ? <p className="mt-6 rounded-lg border border-border px-4 py-8 text-center text-sm text-text-muted">{t('contact.templates.empty')}</p>
                : (
                    <ul className="mt-6 divide-y divide-border border-y border-border">
                        {templates.map(m => (
                            <li key={m.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
                                <div className="min-w-0 flex-1 basis-64">
                                    <p className="wrap-break-word text-sm font-semibold">{m.name} <span className="ml-1 font-normal text-text-muted">{t(`contact.templates.kind_${m.kind}`)}</span></p>
                                    <p className="wrap-break-word mt-1 line-clamp-3 whitespace-pre-line text-sm text-text-muted">{m.body}</p>
                                </div>
                                {m.can_change && (
                                    <div className="flex shrink-0 gap-2">
                                        <button type="button" onClick={() => setDraft({ id: m.id, name: m.name, kind: m.kind, body: m.body })} className={btnSmall}><Pencil className="h-3.5 w-3.5" /> {t('contact.templates.edit')}</button>
                                        <button type="button" onClick={() => remove(m)} disabled={isSaving} className={btnSmall}><Trash2 className="h-3.5 w-3.5" /> {t('contact.templates.delete')}</button>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            {draft && (
                <Dialog title={t(draft.id ? 'contact.templates.edit_title' : 'contact.templates.add')} onClose={() => setDraft(null)} footer={
                    <>
                        <button type="button" onClick={() => setDraft(null)} className={btnSecondary}>{t('contact.common.cancel')}</button>
                        <button type="button" onClick={save} disabled={isSaving} className={btnPrimary}>{isSaving && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.templates.save')}</button>
                    </>
                }>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="template-name" className={labelClass}>{t('contact.templates.name')}</label>
                            <input id="template-name" maxLength={80} value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} placeholder={t('contact.templates.name_placeholder')} className={inputClass} />
                        </div>
                        <div>
                            <label htmlFor="template-kind" className={labelClass}>{t('contact.templates.kind')}</label>
                            <select id="template-kind" value={draft.kind} onChange={e => setDraft({ ...draft, kind: e.target.value as TemplateKind })} className={inputClass}>
                                {TEMPLATE_KINDS.map(k => <option key={k} value={k}>{t(`contact.templates.kind_${k}`)}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="template-body" className={labelClass}>{t('contact.templates.body')}</label>
                            <textarea id="template-body" rows={8} maxLength={2000} value={draft.body} onChange={e => setDraft({ ...draft, body: e.target.value })} className={`${inputClass} resize-none`} />
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-text-muted">
                                {t('contact.templates.words')}
                                {WORDS.map(word => (
                                    <button key={word} type="button" onClick={() => setDraft({ ...draft, body: `${draft.body}{${word}}`.slice(0, 2000) })} className={btnSmall}>{t(`contact.templates.word_${word}`)}</button>
                                ))}
                            </div>
                        </div>
                    </div>
                </Dialog>
            )}
        </section>
    );
}
