'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { companyService } from '@/features/company/company.service';
import { formatOverviewDate } from '@/utils/format';
import { ROUTES } from '@/constants/routes';
import Panel, { PanelLink } from '@/components/ui/Panel';
import StatStrip from '@/components/ui/StatStrip';
import DashboardSkeleton from '@/components/ui/DashboardSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import LoadError from '@/components/ui/LoadError';
import { useLoadState } from '@/hooks/useLoadState';

export default function AdminDashboardPage() {
    const [data, setData] = useState<any>(null);
    const { isLoading, setIsLoading, hasError, setHasError, attempt, retry } = useLoadState();
    const [currentTime, setCurrentTime] = useState('');

    useEffect(() => {
        const updateTime = () => {
            const now = new Date();
            const timeStr = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
            setCurrentTime(`${timeStr} | ${formatOverviewDate(now)}`);
        };

        updateTime();

        const timer = setInterval(updateTime, 1000);

        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        companyService.getAdminDashboard()
            .then((res) => setData(res))
            .catch(() => setHasError(true))
            .finally(() => setIsLoading(false));
    }, [attempt, setHasError, setIsLoading]);

    if (isLoading) return <DashboardSkeleton label="Đang tải dữ liệu tổng quan" />;
    if (hasError) return <LoadError onRetry={retry} />;

    const stats = data?.overview_stats || {};
    const recentCompanies = data?.recent_pending_companies || [];

    return (
        <div className="space-y-6 pb-8 animate-in fade-in">
            <header>
                <h1 className="text-2xl font-semibold tracking-tight text-text">Tổng quan hệ thống</h1>
                <p className="mt-1 text-sm text-text-muted">{currentTime}</p>
            </header>

            <StatStrip stats={[
                { label: 'Người dùng', value: stats.total_users?.value || 0, note: `+${stats.total_users?.trend || 0} trong 30 ngày` },
                { label: 'Doanh nghiệp đã xác minh', value: stats.total_companies?.trend || 0, note: `Trên tổng ${stats.total_companies?.value || 0}`, href: ROUTES.ADMIN_COMPANIES },
                { label: 'Chờ duyệt KYC', value: stats.pending_kyc?.value || 0, note: stats.pending_kyc?.value > 0 ? 'Cần xử lý' : 'Đã duyệt hết', href: ROUTES.ADMIN_COMPANIES, attention: true },
                { label: 'Tin đang mở', value: stats.active_jobs?.value || 0, note: 'Toàn hệ thống' },
            ]} />

            <Panel flush title="Doanh nghiệp chờ duyệt KYC" action={<PanelLink href={ROUTES.ADMIN_COMPANIES}>Xem tất cả</PanelLink>}>
                {recentCompanies.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-140 text-left text-sm">
                            <thead>
                                <tr className="border-b border-border text-xs text-text-muted">
                                    <th className="px-5 py-2.5 font-medium">Doanh nghiệp</th>
                                    <th className="px-3 py-2.5 font-medium">Mã số thuế</th>
                                    <th className="px-3 py-2.5 font-medium">Ngày đăng ký</th>
                                    <th className="px-5 py-2.5"><span className="sr-only">Thao tác</span></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {recentCompanies.map((company: any) => (
                                    <tr key={company.id} className="transition-colors hover:bg-surface-hover">
                                        <td className="px-5 py-3">
                                            <span className="flex items-center gap-3">
                                                {company.logo_url
                                                    ? <img src={company.logo_url} alt="" className="h-8 w-8 shrink-0 rounded-md border border-border bg-white object-contain" referrerPolicy="no-referrer" />
                                                    : <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-surface-sunken text-xs font-semibold text-text-muted">{company.name?.charAt(0).toUpperCase() || '?'}</span>}
                                                <span className="font-medium text-text">{company.name || 'Chưa cập nhật'}</span>
                                            </span>
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-3 tabular-nums text-text-muted">{company.tax_code || '–'}</td>
                                        <td className="px-3 py-3 tabular-nums text-text-muted">{company.created_at ? new Date(company.created_at).toLocaleDateString('vi-VN') : 'Chưa rõ ngày'}</td>
                                        <td className="px-5 py-3 text-right"><PanelLink href={ROUTES.ADMIN_COMPANIES}>Kiểm duyệt</PanelLink></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState compact art="companies" title="Không có hồ sơ nào đang chờ" description="Doanh nghiệp mới gửi hồ sơ xác minh sẽ hiện ở đây." />
                )}
            </Panel>
        </div>
    );
}
