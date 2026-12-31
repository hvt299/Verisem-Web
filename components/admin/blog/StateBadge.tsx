'use client';

import type { BlogState } from '@/features/blog/blog.service';
import { useTranslation } from '@/store/useLanguageStore';

const COLORS: Record<BlogState, string> = {
    draft: 'bg-surface-sunken text-text-muted',
    scheduled: 'bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300',
    published: 'bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400',
    archived: 'bg-surface-sunken text-text-muted',
    deleted: 'bg-surface-sunken text-text-muted',
};

export default function StateBadge({ state }: { state: BlogState }) {
    const { t } = useTranslation();
    return <span className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold ${COLORS[state]}`}>{t(`blog.admin.states.${state}`)}</span>;
}
