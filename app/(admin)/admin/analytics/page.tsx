'use client';

import { useState, useEffect } from 'react';
import { adminService } from '@/features/admin/admin.service';
import AdminAnalytics from '@/components/admin/AdminAnalytics';
import { Activity, RefreshCw } from 'lucide-react';
import StatStrip from '@/components/ui/StatStrip';
import { systemService } from '@/features/system/system.service';
import DashboardSkeleton from '@/components/ui/DashboardSkeleton';
import LoadError from '@/components/ui/LoadError';
import { useLoadState } from '@/hooks/useLoadState';

export default function AdminAnalyticsPage() {
    const [dashboardData, setDashboardData] = useState<any>(null);
    const [metricsData, setMetricsData] = useState<any>(null);
    const { isLoading, setIsLoading, hasError, setHasError, attempt, retry } = useLoadState();
    const [days, setDays] = useState(14);

    useEffect(() => {
        setIsLoading(true);
        Promise.all([
            adminService.getAdminAnalytics(days),
            adminService.getAdminDashboardMetrics(days)
        ])
        .then(([analytics, metrics]) => {
            setDashboardData(analytics);
            setMetricsData(metrics);
        })
        .catch(() => setHasError(true))
        .finally(() => setIsLoading(false));
    }, [days, attempt, setHasError, setIsLoading]);

    if (isLoading) return <DashboardSkeleton label="Đang tải dữ liệu phân tích" />;
    if (hasError) return <LoadError onRetry={retry} />;

    return (
        <div className="space-y-6 animate-in fade-in pb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-text">Phân tích hệ thống</h1>
                    <p className="mt-1 text-sm text-text-muted">Giám sát tổng quan, tải hệ thống, và biểu đồ tăng trưởng từ dữ liệu thực.</p>
                </div>
                <div className="flex gap-2 shrink-0">
                    <select 
                        value={days}
                        onChange={(e) => setDays(Number(e.target.value))}
                        className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm font-semibold rounded-xl px-4 py-2.5 outline-none focus:border-primary-500 shadow-sm cursor-pointer"
                    >
                        <option value="7">7 ngày qua</option>
                        <option value="14">14 ngày qua</option>
                        <option value="30">30 ngày qua</option>
                        <option value="90">3 tháng qua</option>
                        <option value="180">6 tháng qua</option>
                        <option value="365">1 năm qua</option>
                        <option value="9999">Toàn thời gian</option>
                    </select>
                </div>
            </div>

            {/* Metrics Cards */}
            {metricsData && metricsData.overview_stats && (
                <StatStrip className="md:grid-cols-3 xl:grid-cols-6" stats={[
                    { label: 'Tổng người dùng', value: metricsData.overview_stats.total_users?.value || 0, note: `+${metricsData.overview_stats.total_users?.trend || 0} ${days >= 3650 ? 'toàn thời gian' : `trong ${days} ngày`}` },
                    { label: 'Doanh nghiệp', value: metricsData.overview_stats.total_companies?.value || 0 },
                    { label: 'Đã duyệt', value: metricsData.overview_stats.total_companies?.trend || 0 },
                    { label: 'Chờ duyệt', value: metricsData.overview_stats.pending_kyc?.value || 0, attention: true },
                    { label: 'Tin đang mở', value: metricsData.overview_stats.active_jobs?.value || 0 },
                    { label: 'Việc làm mới', value: metricsData.overview_stats.active_jobs?.trend || 0, note: days >= 3650 ? 'Toàn thời gian' : `Trong ${days} ngày` },
                ]} />
            )}

            <AdminAnalytics charts={dashboardData?.charts} />

            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <SystemHealthMonitor />
            </div>
        </div>
    );
}

function SystemHealthMonitor() {
    const [health, setHealth] = useState<Record<string, string> | null>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const fetchHealth = async (force: boolean = false) => {
        if (!force && typeof document !== 'undefined' && document.hidden) return;
        setIsRefreshing(true);
        try {
            const res = await systemService.getSystemHealth();
            setHealth(res);
        } catch (e) {
            setHealth({ error: 'disconnected' });
        } finally {
            setIsRefreshing(false);
        }
    };

    useEffect(() => {
        fetchHealth(true);
        // Ping every 60s instead of 30s, and pause if browser tab is hidden
        const interval = setInterval(() => fetchHealth(false), 60000);
        return () => clearInterval(interval);
    }, []);

    const getStatusColor = (status: string) => {
        if (!status) return 'bg-slate-500';
        if (status === 'connected' || status === 'healthy' || status === 'Hoạt động' || status === 'Bỏ qua') return 'bg-green-500';
        return 'bg-red-500';
    };

    const getStatusText = (status: string) => {
        if (!status) return 'Đang tải...';
        if (status === 'connected' || status === 'healthy' || status === 'Hoạt động') return 'Hoạt động';
        if (status === 'Bỏ qua') return 'Hoạt động (Local)';
        return status;
    };

    if (!health) {
        return (
            <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
                <Activity className="w-5 h-5" />
                <span className="text-sm font-medium">Đang kiểm tra tín hiệu máy chủ...</span>
            </div>
        );
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-slate-800 dark:text-white tracking-tight">Giám sát kết nối backend</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Tự động kiểm tra định kỳ mỗi 60s (Cache 5 phút bảo vệ Quota AI)</p>
                    </div>
                </div>
                <button
                    onClick={() => fetchHealth(true)}
                    disabled={isRefreshing}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer disabled:opacity-50"
                    title="Làm mới trạng thái kết nối"
                >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                    <span>Làm mới</span>
                </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4">
                <HealthCard title="NextJS / FastAPI" status={health.fastapi} />
                <HealthCard title="MongoDB Database" status={health.mongodb} />
                <HealthCard title="Redis Cache" status={health.redis} />
                <HealthCard title="Gemini 3.6 Flash" status={health.gemini_3_6} />
                <HealthCard title="Gemini 3.1 Lite" status={health.gemini_3_1_lite} />
                <HealthCard title="Gemini 2.5 Flash" status={health.gemini_2_5} />
                <HealthCard title="BGE-M3 (Vector)" status={health.bgem3} />
            </div>
        </div>
    );

    function HealthCard({ title, status }: { title: string, status: string }) {
        const isError = !['connected', 'healthy', 'Hoạt động', 'Bỏ qua'].includes(status);
        return (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 flex flex-col justify-between">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-3 truncate" title={title}>{title}</p>
                <div className="flex items-center gap-2">
                    <span className="relative flex w-2.5 h-2.5 shrink-0">
                        <span className={`relative inline-flex w-2.5 h-2.5 rounded-full ${getStatusColor(status)}`} />
                    </span>
                    <span className={`text-sm font-bold truncate ${isError ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                        {getStatusText(status)}
                    </span>
                </div>
            </div>
        );
    }
}
