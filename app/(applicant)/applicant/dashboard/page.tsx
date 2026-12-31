'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useMyProfile } from '@/features/application/useApplication';
import apiClient from '@/lib/api-client';
import { applicationService } from '@/features/application/application.service';

import ProfileHealthCard from '@/components/candidates/overview/ProfileHealthCard';
import QuickStatsCards from '@/components/candidates/overview/QuickStatsCards';
import RecentApplications from '@/components/candidates/overview/RecentApplications';
import RecommendedJobs from '@/components/candidates/overview/RecommendedJobs';
import ApplicantAnalytics from '@/components/candidates/overview/ApplicantAnalytics';
import DashboardSkeleton from '@/components/ui/DashboardSkeleton';
import { useCurrentTime } from '@/hooks/useCurrentTime';
import { useTranslation } from '@/store/useLanguageStore';
import LoadError from '@/components/ui/LoadError';
import { useLoadState } from '@/hooks/useLoadState';

export default function ApplicantOverviewPage() {
    const { t } = useTranslation();
    const { user } = useAuthStore();
    const { profile, isLoading: isProfileLoading } = useMyProfile();
    const [applications, setApplications] = useState<any[]>([]);
    const [metrics, setMetrics] = useState<any>(null);
    const { isLoading: isLoadingApps, setIsLoading: setIsLoadingApps, hasError, setHasError, attempt, retry } = useLoadState();
    const currentTime = useCurrentTime();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [appData, resMetrics] = await Promise.all([applicationService.getMyApplications(), apiClient.get('/apply/dashboard/metrics')]);
                setApplications(appData);
                setMetrics(resMetrics.data?.data || null);
            } catch {
                setHasError(true);
            } finally {
                setIsLoadingApps(false);
            }
        };

        fetchDashboardData();
    }, [attempt, setHasError, setIsLoadingApps]);

    if (isProfileLoading || isLoadingApps || !user) return <DashboardSkeleton label={t('applicant.dashboard.loading')} />;
    if (hasError) return <LoadError onRetry={retry} />;

    const hour = new Date().getHours();
    const greeting = t(`applicant.overview.health.${hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}`);
    const firstName = user.full_name?.split(' ').pop() || t('applicant.overview.health.you');

    return (
        <div className="space-y-6 pb-10 animate-in fade-in">
            <header>
                <h1 className="text-2xl font-semibold tracking-tight text-text">{greeting}, {firstName}</h1>
                <p className="mt-1 text-sm text-text-muted">{currentTime}</p>
            </header>

            <ProfileHealthCard profile={profile} />
            <QuickStatsCards applications={applications} />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
                <div className="min-w-0 xl:col-span-3"><RecentApplications applications={applications} /></div>
                <div className="min-w-0 xl:col-span-2"><RecommendedJobs profile={profile} /></div>
            </div>

            <ApplicantAnalytics metrics={metrics} />
        </div>
    );
}
