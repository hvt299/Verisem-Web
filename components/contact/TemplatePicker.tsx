'use client';

import { useRef } from 'react';
import toast from 'react-hot-toast';
import { inputClass } from '@/components/ui/Dialog';
import type { TemplateKind } from '@/features/workspace/workspace.service';
import { useWorkspace } from '@/features/workspace/useWorkspace';
import { useTranslation } from '@/store/useLanguageStore';

/**
 * Puts a message of the company's library in the text box. Only the ready-made text is replaced;
 * words HR already typed are kept and the template is added below them.
 */
export default function TemplatePicker({ kind, value, onChange, maxLength, candidateName, jobTitle, readyMade = '' }: {
    kind: TemplateKind;
    value: string;
    onChange: (text: string) => void;
    maxLength: number;
    /** Without a name (several people at once) {ten} becomes "bạn". */
    candidateName?: string;
    jobTitle?: string;
    /** The text the box starts with, when it was not typed by a person. */
    readyMade?: string;
}) {
    const { t } = useTranslation();
    const { data } = useWorkspace();
    const inserted = useRef(readyMade);
    const templates = (data?.message_templates || []).filter(m => m.kind === kind || m.kind === 'message');
    if (!templates.length) return null;

    const pick = (id: string) => {
        const template = templates.find(m => m.id === id);
        if (!template) return;
        const words: Record<string, string> = {
            ten: candidateName || t('contact.templates.you'), vi_tri: jobTitle || t('contact.result.this_job'), cong_ty: data?.company_name || '',
        };
        const text = template.body.replace(/\{(ten|vi_tri|cong_ty)\}/g, (_, key: string) => words[key]);
        const full = !value.trim() || value === inserted.current ? text : `${value.trimEnd()}\n\n${text}`;
        if (full.length > maxLength) toast.error(t('contact.templates.too_long', { max: maxLength }));
        inserted.current = full.slice(0, maxLength);
        onChange(inserted.current);
    };

    return (
        <select aria-label={t('contact.templates.pick')} value="" onChange={e => pick(e.target.value)} className={`${inputClass} mb-2 py-1.5`}>
            <option value="">{t('contact.templates.pick')}</option>
            {templates.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
    );
}
