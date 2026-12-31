'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useJobRanking } from "@/features/job/useJob";
import { useTranslation } from '@/store/useLanguageStore';
import JobDetailHeader from '@/components/jobs/detail/JobDetailHeader';
import JobDetailTabs from '@/components/jobs/detail/JobDetailTabs';
import TabJobInfo from '@/components/jobs/detail/TabJobInfo';
import TabAIConfig from '@/components/jobs/detail/TabAIConfig';
import TabCandidates from '@/components/jobs/detail/TabCandidates';
import EditRequest from '@/components/jobs/detail/EditRequest';
import PostingRequest from '@/components/jobs/detail/PostingRequest';
import CloseJobDialog from '@/components/jobs/CloseJobDialog';
import { btnSmall } from '@/components/ui/Dialog';
import { getJobState } from '@/utils/tier-colors';
import { DetailSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';

export default function JobLeaderboardPage() {
    const { t } = useTranslation();
    const params = useParams();
    const jobId = params.id as string;

    const { jobInfo, setJobInfo, companyInfo, candidates, setCandidates, isLoading, hasError, refetch } = useJobRanking(jobId);

    const [isClosing, setIsClosing] = useState(false);
    const [activeTab, setActiveTab] = useState<'candidates' | 'job_info' | 'ai_config'>('candidates');

    if (isLoading) return <DetailSkeleton />;
    if (hasError) return <LoadError onRetry={refetch} />;

    if (!jobInfo) {
        return <div className="text-center py-20 text-slate-500 dark:text-slate-400 font-semibold">{t('hr.job_not_found')}</div>;
    }

    const hiredCount = candidates.filter(c => c.status === 'hired').length;
    const isFilled = getJobState(jobInfo) === 'open' && !!jobInfo.headcount && hiredCount >= jobInfo.headcount;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-8">

            {/* PHASE 1: HEADER */}
            <JobDetailHeader
                jobInfo={jobInfo}
                companyInfo={companyInfo}
                onReopened={() => setJobInfo({ ...jobInfo, status: 'open' as typeof jobInfo.status })}
                onRequestClose={() => setIsClosing(true)}
            />

            {jobInfo.posting_request && <PostingRequest job={jobInfo} onChanged={refetch} />}
            {jobInfo.edit_request && <EditRequest job={jobInfo} onChanged={refetch} />}

            {/* H3: enough people hired, the job still takes applications */}
            {isFilled && (
                <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-sm text-text">
                    <p>{t('contact.closing.filled', { hired: hiredCount, total: jobInfo.headcount || 1 })}</p>
                    <button type="button" onClick={() => setIsClosing(true)} className={btnSmall}>{t('contact.closing.title')}</button>
                </div>
            )}
            {isClosing && <CloseJobDialog job={jobInfo} onClose={() => setIsClosing(false)} onClosed={() => { setIsClosing(false); refetch(); }} />}

            {/* VÙNG NỘI DUNG CHÍNH */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden min-h-125">

                {/* PHASE 1: THANH TABS NGANG */}
                <JobDetailTabs
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    candidateCount={candidates.length}
                />

                {/* KHU VỰC RENDER CONTENT THEO TAB */}
                <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-900/50 min-h-0">
                    {activeTab === 'candidates' && (
                        <TabCandidates
                            candidates={candidates}
                            setCandidates={setCandidates}
                            jobTitle={jobInfo.title}
                            jobId={jobId}
                            semanticReady={jobInfo.semantic_ready !== false}
                        />
                    )}

                    {activeTab === 'job_info' && (
                        <TabJobInfo jobInfo={jobInfo} />
                    )}

                    {activeTab === 'ai_config' && (
                        <TabAIConfig jobInfo={jobInfo} />
                    )}
                </div>
            </div>
        </div>
    );
}