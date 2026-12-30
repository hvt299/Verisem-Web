'use client';

import { DoNotContactBadge } from '@/components/contact/DoNotContact';
import { PoolCandidate } from '@/types';
import { currentLocale } from '@/lib/i18n-label';
import { useTranslation } from '@/store/useLanguageStore';

const SOURCE_LABEL: Record<string, string> = { hr_upload: 'HR tải lên', applied: 'Ứng tuyển' };

/** Nhãn nguồn, "2 nguồn", "Đã rút", nhãn của HR và các job ứng viên đã nộp. */
export default function PoolRowMeta({ row, compact = false }: { row: PoolCandidate; compact?: boolean }) {
    const { t } = useTranslation();
    const jobs = row.applications || [];
    return (
        <div className={`flex flex-wrap items-center gap-1.5 ${compact ? 'justify-center' : ''}`}>
            {row.sources.length > 1 ? (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-violet-50 text-violet-600 border border-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/30" title="HR tải lên và ứng tuyển">
                    2 nguồn
                </span>
            ) : (
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${row.sources[0] === 'applied'
                    ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30'
                    : 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'}`}>
                    {SOURCE_LABEL[row.sources[0]] || row.sources[0]}
                </span>
            )}
            <DoNotContactBadge label={row.do_not_contact} />
            {row.is_withdrawn && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-amber-50 text-amber-600 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30">
                    Đã rút
                </span>
            )}
            {(row.tags || []).map(tag => (
                <span key={tag} className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary-50 text-primary-600 border border-primary-200 dark:bg-primary-500/10 dark:text-primary-300 dark:border-primary-500/30">
                    {tag}
                </span>
            ))}
            {(row.previous_versions || []).map((v, i) => v.file_url && (
                <a key={v.file_url} href={v.file_url} target="_blank" rel="noopener noreferrer"
                    className="text-xs text-text-muted underline underline-offset-2 hover:text-text" title={v.filename || undefined}>
                    {t('contact.pool.version_previous', { date: v.uploaded_at ? new Date(v.uploaded_at).toLocaleDateString(currentLocale()) : `${i + 1}` })}
                </a>
            ))}
            {jobs.length > 0 && (
                <span className="text-[10px] font-medium text-slate-400 truncate max-w-full" title={jobs.map(j => j.job_title).join(', ')}>
                    Đã nộp: {jobs[0].job_title}{jobs.length > 1 ? ` +${jobs.length - 1}` : ''}
                </span>
            )}
        </div>
    );
}
