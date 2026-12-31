'use client';

import { EmptyState } from '@/components/ui/EmptyState';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bookmark, Calendar, MapPin, DollarSign, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import apiClient from '@/lib/api-client';
import { ROUTES } from '@/constants/routes';
import { formatSalaryRange } from '@/utils/format';
import { useTranslation } from '@/store/useLanguageStore';
import { CardListSkeleton, PageSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';
import { useLoadState } from '@/hooks/useLoadState';

export default function SavedJobsPage() {
    const { t, language } = useTranslation();
    const [jobs, setJobs] = useState<any[]>([]);
    const { isLoading, setIsLoading, hasError, setHasError, attempt, retry } = useLoadState();
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 9;

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const res = await apiClient.get('/apply/saved-jobs/list');
                const data = res.data?.data || [];
                setJobs(data);
            } catch (error) {
                setHasError(true);
            } finally {
                setIsLoading(false);
            }
        };
        fetchJobs();
    }, [attempt, setHasError, setIsLoading]);

    const handleUnsave = async (jobId: string) => {
        try {
            await apiClient.delete('/apply/saved-jobs/' + jobId);
            setJobs(prev => prev.filter(j => j.id !== jobId));
            toast.success(t('applicant.saved_jobs.unsaved'));
        } catch (error) {
            toast.error(t('applicant.saved_companies.unsave_error'));
        }
    };

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    if (isLoading) return <PageSkeleton filters><CardListSkeleton grid items={6} /></PageSkeleton>;
    if (hasError) return <LoadError onRetry={retry} />;

    const filtered = jobs.filter(job =>
        job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const totalPages = Math.ceil(filtered.length / pageSize);

    return (
        <div className="space-y-6 animate-in fade-in pb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-text">{t('applicant.saved_jobs.title')}</h1>
                    <p className="mt-1 text-sm text-text-muted">{t('applicant.saved_jobs.subtitle')}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2 shrink-0">
                    <Bookmark className="w-4 h-4 text-primary-500 dark:text-primary-400" />
                    {t('applicant.my_applications.total_before')}<span className="text-primary-600 dark:text-primary-400">{jobs.length}</span>{t('applicant.saved_jobs.total_after')}
                </div>
            </div>

            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 w-5 h-5" />
                <input
                    type="text"
                    placeholder={t('applicant.common.search')}
                    className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-slate-700 dark:text-white text-sm font-medium focus:border-primary-500 transition-colors shadow-sm"
                    data-page-search
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {paginated.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {paginated.map(job => (
                        <div key={job.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col hover:shadow-md transition-all group">
                            <div className="flex items-start gap-4 mb-5">
                                <div className="w-14 h-14 shrink-0 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 bg-white flex items-center justify-center shadow-sm">
                                    {job.company_logo ? (
                                        <img src={job.company_logo} alt={job.company_name} className="w-full h-full object-contain p-2" />
                                    ) : (
                                        <span className="font-bold text-xl text-slate-300 bg-slate-50 w-full h-full flex items-center justify-center">
                                            {job.company_name?.charAt(0).toUpperCase()}
                                        </span>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-semibold text-slate-900 dark:text-white text-base truncate group-hover:text-primary-600 transition-colors" title={job.title}>{job.title}</h4>
                                    <div className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-1 truncate">
                                        {job.company_name}
                                    </div>
                                </div>
                            </div>
                            
                            <div className="space-y-3 mb-6">
                                <div className="flex flex-wrap gap-2">
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                        <MapPin className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                                        {typeof job.location === 'object' ? (job.location?.country && job.location.country !== 'Việt Nam' ? job.location.country : job.location?.province_name || t('applicant.saved_jobs.nationwide')) : (job.location || t('applicant.common.unknown'))}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-xs font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/20">
                                        <DollarSign className="w-3.5 h-3.5" />
                                        {formatSalaryRange(job.salary) || t('applicant.saved_jobs.negotiable')}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                                    <Calendar className="w-3.5 h-3.5" /> {t('applicant.saved_jobs.deadline', { date: job.deadline ? new Date(job.deadline).toLocaleDateString(language === 'EN' ? 'en-US' : 'vi-VN') : t('applicant.saved_jobs.no_deadline') })}
                                </div>
                            </div>

                            <div className="mt-auto pt-5 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center gap-3">
                                <Link href={ROUTES.PUBLIC_JOB_DETAIL(job.id)} className="flex-1 text-center py-2 bg-primary-50 hover:bg-primary-100 text-primary-600 font-semibold rounded-xl transition-colors text-sm dark:bg-primary-500/15 dark:text-primary-300">
                                    {t('applicant.common.view_details')}
                                </Link>
                                <button onClick={() => handleUnsave(job.id)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold rounded-xl transition-colors text-sm">
                                    {t('applicant.saved_companies.unsave')}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <EmptyState
                    art="jobs"
                    title={jobs.length ? t('applicant.saved_jobs.no_match') : t('applicant.saved_jobs.empty')}
                    description={jobs.length ? undefined : t('applicant.saved_jobs.empty_hint')}
                    action={!jobs.length && <Link href={ROUTES.PUBLIC_JOBS} className="inline-flex h-10 items-center rounded-lg bg-button-primary-bg px-4 text-sm font-semibold text-white transition-colors hover:bg-button-primary-hover">{t('applicant.my_applications.find_jobs')}</Link>}
                />
            )}
            
            {totalPages > 1 && (
                <div className="flex items-center justify-between pt-8 border-t border-slate-200 dark:border-slate-800 mt-8">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {t('applicant.common.showing')} <span className="font-semibold text-slate-800 dark:text-white">{(currentPage - 1) * pageSize + 1}</span> {t('applicant.common.to')} <span className="font-semibold text-slate-800 dark:text-white">{Math.min(currentPage * pageSize, filtered.length)}</span> {t('applicant.common.results')}
                    </p>
                    <div className="flex items-center gap-2">
                        <button aria-label={t('common.a11y.prev')} onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-sm">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button aria-label={t('common.a11y.next')} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-sm">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
