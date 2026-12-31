'use client';

import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import apiClient from '@/lib/api-client';
import { ROUTES } from '@/constants/routes';
import MemberAnalytics from './MemberAnalytics';
import { CampaignTable, RecentApplicantList } from './DashboardBlocks';
import Panel, { PanelLink } from '@/components/ui/Panel';
import WeekStrip from '@/components/interviews/WeekStrip';
import StatStrip from '@/components/ui/StatStrip';
import DashboardSkeleton from '@/components/ui/DashboardSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import LoadError from '@/components/ui/LoadError';
import { useLoadState } from '@/hooks/useLoadState';

export default function MemberWorkspace({ currentTime }: { currentTime: string }) {
    const [data, setData] = useState<any>(null);
    const { isLoading, setIsLoading, hasError, setHasError, attempt, retry } = useLoadState();

    useEffect(() => {
        const fetchMetrics = async () => {
            try {
                const res = await apiClient.get(`/jobs/dashboard/metrics?scope=me&t=${Date.now()}`);
                setData(res.data.data);
            } catch {
                setHasError(true);
            } finally {
                setIsLoading(false);
            }
        };

        fetchMetrics();
    }, [attempt, setHasError, setIsLoading]);

    if (isLoading) return <DashboardSkeleton label="Đang tải bàn làm việc" />;
    if (hasError) return <LoadError onRetry={retry} />;

    const stats = data?.todo_stats || {};
    const assignedJobs = data?.assigned_jobs || [];
    const schedule = data?.today_schedule || [];
    const recentApps = data?.recent_applicants || [];

    return (
        <div className="space-y-6 pb-10 animate-in fade-in">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-text">Bàn làm việc của tôi</h1>
                    <p className="mt-1 text-sm text-text-muted">{currentTime}</p>
                </div>
                <Link href={ROUTES.HR_CANDIDATES} className="group inline-flex h-10 w-fit items-center gap-2 rounded-lg bg-button-primary-bg px-4 text-sm font-semibold text-white transition-colors hover:bg-button-primary-hover">
                    Mở kho hồ sơ <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
            </header>

            <StatStrip stats={[
                { label: 'CV mới cần duyệt', value: stats.new_cvs_to_review || 0, attention: true },
                { label: 'Phỏng vấn còn lại tuần này', value: stats.interviews_this_week || 0 },
                { label: 'Chiến dịch phụ trách', value: stats.total_assigned_jobs || 0, href: ROUTES.HR_JOBS },
                { label: 'Tổng CV quản lý', value: stats.total_cvs_managed || 0, href: ROUTES.HR_CANDIDATES },
            ]} />

            <Panel flush title="Lịch hôm nay">
                {schedule.length > 0 ? (
                    <ol className="divide-y divide-border">
                        {schedule.map((item: any, idx: number) => (
                            <li key={idx} className="flex gap-4 px-5 py-3">
                                <span className="w-24 shrink-0 text-sm font-semibold tabular-nums text-text">{item.time}</span>
                                <span className={`w-0.5 shrink-0 rounded-full ${item.type === 'interview' ? 'bg-primary-500' : 'bg-border-hover'}`} />
                                <span className="min-w-0">
                                    <span className="block text-sm font-medium text-text">{item.title}</span>
                                    <span className="mt-0.5 block text-xs text-text-muted">{item.subtitle}</span>
                                </span>
                            </li>
                        ))}
                    </ol>
                ) : (
                    <EmptyState compact art="calendar" title="Hôm nay không có lịch" description="Lịch phỏng vấn trong ngày sẽ hiện ở đây. Bạn có thể dùng thời gian này để xem hồ sơ mới." />
                )}
            </Panel>

            <WeekStrip mine />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <Panel flush className="xl:col-span-2" title="Chiến dịch đang phụ trách" action={<PanelLink href={ROUTES.HR_JOBS}>Xem tất cả</PanelLink>}>
                    <CampaignTable jobs={assignedJobs} emptyTitle="Chưa được phân công chiến dịch nào" emptyHint="Chiến dịch được giao sẽ xuất hiện tại đây." />
                </Panel>
                <Panel flush title="Hồ sơ ứng tuyển mới">
                    <RecentApplicantList applications={recentApps} />
                </Panel>
            </div>

            <MemberAnalytics charts={data?.charts} />
        </div>
    );
}
