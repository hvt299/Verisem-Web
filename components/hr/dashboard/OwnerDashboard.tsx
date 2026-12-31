'use client';

import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import apiClient from '@/lib/api-client';
import { ROUTES } from '@/constants/routes';
import { useSubscription } from '@/hooks/useSubscription';
import { useSubscriptionPlans } from '@/hooks/useSubscriptionPlans';
import { useJobList } from '@/features/job/useJob';
import OwnerAnalytics from './OwnerAnalytics';
import WeekStrip from '@/components/interviews/WeekStrip';
import { CampaignTable, RecentApplicantList } from './DashboardBlocks';
import Panel, { PanelLink } from '@/components/ui/Panel';
import StatStrip from '@/components/ui/StatStrip';
import DashboardSkeleton from '@/components/ui/DashboardSkeleton';
import LoadError from '@/components/ui/LoadError';
import { useLoadState } from '@/hooks/useLoadState';

export default function OwnerDashboard({ currentTime }: { currentTime: string }) {
    const [data, setData] = useState<any>(null);
    const { isLoading, setIsLoading, hasError, setHasError, attempt, retry } = useLoadState();

    const { jobs } = useJobList();
    const { data: myPlanRes } = useSubscription();
    const { data: plansRes } = useSubscriptionPlans('hr');

    const currentPlanCode = myPlanRes?.data?.current_plan_code || 'hr_free';
    const currentPlan = plansRes?.data?.find((p: any) => p.plan_code === currentPlanCode);
    const maxActiveJobs = currentPlan?.features?.max_active_jobs || 1;

    useEffect(() => {
        const fetchMetrics = async () => {
            try {
                const res = await apiClient.get(`/jobs/dashboard/metrics?scope=company&t=${Date.now()}`);
                setData(res.data.data);
            } catch {
                setHasError(true);
            } finally {
                setIsLoading(false);
            }
        };

        fetchMetrics();
    }, [attempt, setHasError, setIsLoading]);

    if (isLoading) return <DashboardSkeleton label="Đang tải dữ liệu tổng quan" />;
    if (hasError) return <LoadError onRetry={retry} />;

    const stats = data?.overview_stats || {};
    const pipelines = data?.active_pipelines || [];
    const recentApps = data?.recent_applicants || [];

    const activeJobsCount = jobs.filter((job) => job.status === 'open' && (!job.deadline || new Date(job.deadline).getTime() > Date.now())).length;
    const isJobLimitReached = activeJobsCount >= maxActiveJobs;

    const trendNote = (stat: any) => (stat?.trend > 0
        ? <span className={stat.is_up ? 'text-success-700 dark:text-success-400' : 'text-error-600 dark:text-error-400'}>{stat.is_up ? 'Tăng' : 'Giảm'} {stat.trend}%</span>
        : undefined);

    const createClass = 'inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold';

    return (
        <div className="space-y-6 pb-10 animate-in fade-in">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-text">Tổng quan doanh nghiệp</h1>
                    <p className="mt-1 text-sm text-text-muted">{currentTime}</p>
                </div>

                {isJobLimitReached ? (
                    <div className="sm:text-right">
                        <button type="button" disabled className={`${createClass} cursor-not-allowed bg-surface-sunken text-text-subtle`}>
                            <Plus className="h-4 w-4" /> Tạo chiến dịch mới
                        </button>
                        <p className="mt-1.5 text-xs text-text-muted">Đã đạt giới hạn {maxActiveJobs} chiến dịch của gói cước. <Link href={ROUTES.HR_BILLING} className="font-medium text-primary-600 underline underline-offset-2 dark:text-primary-400">Xem gói cước</Link></p>
                    </div>
                ) : (
                    <Link href={ROUTES.HR_JOB_CREATE} className={`${createClass} w-fit bg-button-primary-bg text-white transition-colors hover:bg-button-primary-hover`}>
                        <Plus className="h-4 w-4" /> Tạo chiến dịch mới
                    </Link>
                )}
            </header>

            <StatStrip stats={[
                { label: 'Chiến dịch đang mở', value: stats.active_jobs?.value || 0, note: trendNote(stats.active_jobs), href: ROUTES.HR_JOBS },
                { label: 'Tổng CV trong kho', value: stats.total_cvs?.value || 0, note: trendNote(stats.total_cvs), href: ROUTES.HR_CANDIDATES },
                { label: 'CV chất lượng cao', value: stats.high_quality_cvs?.value || 0, note: trendNote(stats.high_quality_cvs) },
                { label: 'Chuyên viên HR', value: stats.total_hr?.value || 0, note: trendNote(stats.total_hr) },
            ]} />

            <WeekStrip />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <Panel flush className="xl:col-span-2" title="Chiến dịch đang mở" action={<PanelLink href={ROUTES.HR_JOBS}>Xem tất cả</PanelLink>}>
                    <CampaignTable jobs={pipelines} emptyTitle="Chưa có chiến dịch nào đang mở" emptyHint="Chiến dịch đang hoạt động sẽ xuất hiện tại đây." />
                </Panel>
                <Panel flush title="Hồ sơ ứng tuyển mới">
                    <RecentApplicantList applications={recentApps} />
                </Panel>
            </div>

            <OwnerAnalytics charts={data?.charts} />
        </div>
    );
}
