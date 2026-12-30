'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { companyService } from '@/features/company/company.service';
import { inputClass, labelClass } from '@/components/ui/Dialog';
import { useTranslation } from '@/store/useLanguageStore';

export interface CompanyRef { id: string; name: string }

/** Companies that must not find the applicant, such as the current employer. */
export default function HiddenCompaniesField({ value, onChange }: { value: CompanyRef[]; onChange: (value: CompanyRef[]) => void }) {
    const { t } = useTranslation();
    const [query, setQuery] = useState('');
    const [found, setFound] = useState<CompanyRef[] | null>(null);

    useEffect(() => {
        const q = query.trim();
        if (q.length < 2) return setFound(null);
        const timer = setTimeout(() => {
            companyService.getPublicCompanies({ q, page: 1, page_size: 8 })
                .then((rows: CompanyRef[]) => setFound(rows.map(c => ({ id: c.id, name: c.name }))))
                .catch(() => setFound(null));
        }, 300);
        return () => clearTimeout(timer);
    }, [query]);

    const options = found?.filter(c => !value.some(v => v.id === c.id));

    return (
        <div className="text-text">
            <label htmlFor="hidden-company" className={labelClass}>{t('contact.hidden.title')}</label>
            {value.length > 0 && (
                <ul className="mb-2 flex flex-wrap gap-2">
                    {value.map(c => (
                        <li key={c.id} className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1 text-sm">
                            {c.name}
                            <button type="button" onClick={() => onChange(value.filter(v => v.id !== c.id))} aria-label={t('contact.hidden.remove', { name: c.name })} className="text-text-muted hover:text-text"><X className="h-3.5 w-3.5" /></button>
                        </li>
                    ))}
                </ul>
            )}
            <input id="hidden-company" value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') e.preventDefault(); }} placeholder={t('contact.hidden.placeholder')} autoComplete="off" className={inputClass} />
            {options && (
                <ul className="mt-1 overflow-hidden rounded-lg border border-border bg-surface text-sm">
                    {options.length === 0 && <li className="px-3 py-2 text-text-muted">{t('contact.hidden.none')}</li>}
                    {options.map(c => (
                        <li key={c.id}>
                            <button type="button" onClick={() => { onChange([...value, c]); setQuery(''); }} className="block w-full px-3 py-2 text-left hover:bg-surface-hover">{c.name}</button>
                        </li>
                    ))}
                </ul>
            )}
            <p className="mt-1.5 text-xs text-text-muted">{t('contact.hidden.hint')}</p>
        </div>
    );
}
