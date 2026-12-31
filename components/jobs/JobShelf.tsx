'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';
import JobTile, { TileJob } from './JobTile';

interface JobShelfProps<Sort extends string> {
    title: string;
    subtitle: string;
    viewAllHref: string;
    sort: Sort;
    onSortChange: (sort: Sort) => void;
    sortOptions: { value: Sort; label: string }[];
    /** The object usePublicJobsPage returns. */
    data: { jobs: TileJob[]; total: number; totalPages: number; page: number; setPage: (page: number) => void; isLoading: boolean };
    className?: string;
}

/** A titled row of jobs, paged on the server. Used on the home page and under the job search. */
export default function JobShelf<Sort extends string>({ title, subtitle, viewAllHref, sort, onSortChange, sortOptions, data, className }: JobShelfProps<Sort>) {
    const { t } = useTranslation();
    const { jobs, total, page, setPage, isLoading } = data;
    const totalPages = Math.max(1, data.totalPages);

    // Hidden until the first page arrives, and when there is nothing to show.
    if (total === 0) return null;

    const pageButton = 'flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-text-muted transition-colors hover:border-border-hover hover:text-text disabled:cursor-not-allowed disabled:opacity-40';

    return (
        <section className={className}>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-text">{title}</h2>
                    <p className="mt-1 text-sm text-text-muted">{subtitle}</p>
                </div>
                <div className="flex items-center gap-4">
                    <select
                        value={sort}
                        onChange={(e) => onSortChange(e.target.value as Sort)}
                        aria-label={t('landing.hot_jobs.sort_by')}
                        className="h-9 rounded-lg border border-input-border bg-surface px-2.5 text-sm font-medium text-text outline-none focus:border-input-focus"
                    >
                        {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                    <Link href={viewAllHref} className="group flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400">
                        {t('landing.hot_jobs.view_all')}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                </div>
            </div>

            <motion.div
                key={`${page}-${sort}`}
                initial="hidden"
                animate="visible"
                variants={{ visible: { transition: { staggerChildren: 0.04 } } }}
                className={cn('grid grid-cols-1 gap-4 transition-opacity md:grid-cols-2 lg:grid-cols-3', isLoading && 'opacity-60')}
            >
                {jobs.map((job) => (
                    <motion.div key={job.id} variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.3 } } }} className="min-w-0">
                        <JobTile job={job} />
                    </motion.div>
                ))}
            </motion.div>

            {totalPages > 1 && (
                <div className="mt-5 flex items-center justify-between gap-4 text-sm text-text-muted">
                    <span>{t('landing.hot_jobs.jobs_count', { count: total })}</span>
                    <div className="flex items-center gap-2">
                        <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} aria-label={t('landing.hot_jobs.prev_page')} className={pageButton}>
                            <ChevronLeft className="h-4 w-4" />
                        </button>
                        <span className="min-w-12 text-center font-medium tabular-nums">{page} / {totalPages}</span>
                        <button type="button" disabled={page >= totalPages} onClick={() => setPage(page + 1)} aria-label={t('landing.hot_jobs.next_page')} className={pageButton}>
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}
