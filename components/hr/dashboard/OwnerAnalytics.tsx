'use client';

import { chartColor } from '@/lib/chart-colors';
import { EmptyState } from '@/components/ui/EmptyState';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ApplicationStatus } from '@/types/common';
import { APPLICATION_STATUS_CONFIG } from '@/constants/application.constants';

/** Nhãn trục ngắn gọn: tên job, tên nhân sự dài làm tràn biểu đồ. Tooltip vẫn hiện tên đầy đủ. */
const shortLabel = (value: string, max = 12) => {
    const text = String(value ?? '');
    return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
};

export default function OwnerAnalytics({ charts }: { charts: any }) {
    if (!charts) return null;

    const { top_jobs, pipeline_health, team_workload, hiring_goal } = charts;

    
    const hasTopJobsData = Array.isArray(top_jobs) && top_jobs.length > 0;
    const hasTeamWorkloadData = Array.isArray(team_workload) && team_workload.length > 0 && team_workload.some((tw: any) => tw.cv_count > 0);

    const pipelineData = buildPipelineData(pipeline_health);
    const hasPipelineData = pipelineData.length > 0;

    return (
        <div className="space-y-6">
            <h2 className="text-lg font-semibold text-text">Báo cáo tuyển dụng</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <AnalyticsCard>
                    <AnalyticsHeader title="Hiệu suất nhân viên" description="Lượng CV đang được phân công" />

                    <div className="relative flex-1 min-h-67.5 w-full p-4">
                        {hasTeamWorkloadData ? (
                            <>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={team_workload} margin={{ top: 10, right: 8, left: -20, bottom: 4 }}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="var(--color-border)" opacity={0.5} />
                                        <XAxis dataKey="name" interval={0} tickFormatter={(v: string) => shortLabel(v)} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} />
                                        <RechartsTooltip cursor={{ fill: 'var(--color-surface-hover)', opacity: 0.5 }} contentStyle={{ borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card-bg)', boxShadow: 'var(--shadow-dropdown)', color: 'var(--color-text)', fontWeight: 'bold' }}  itemStyle={{ color: "var(--color-text)", fontWeight: "bold" }} />
                                        <Bar dataKey="cv_count" name="Số CV đang xử lý" fill="var(--color-primary-500)" radius={[5, 5, 0, 0]} barSize={26}>
                                            
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </>
                        ) : (
                            <EmptyState compact art="chart" title="Chưa có dữ liệu phân công" description="Dữ liệu sẽ xuất hiện khi có nhân viên được gán xử lý hồ sơ." />
                        )}
                    </div>
                </AnalyticsCard>

                <AnalyticsCard>
                    <AnalyticsHeader title="Chiến dịch nổi bật" description="Top 5 chiến dịch thu hút nhiều CV nhất" />

                    <div className="relative flex-1 min-h-67.5 w-full p-4">
                        {hasTopJobsData ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={top_jobs} margin={{ top: 10, right: 8, left: -20, bottom: 4 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="var(--color-border)" opacity={0.5} />

                                    <XAxis dataKey="name" interval={0} tickFormatter={(v: string) => shortLabel(v)} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} dy={10} />

                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} />

                                    <RechartsTooltip cursor={{ fill: 'var(--color-surface-hover)', opacity: 0.5 }} contentStyle={{ borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card-bg)', boxShadow: 'var(--shadow-dropdown)', color: 'var(--color-text)', fontWeight: 'bold' }}  itemStyle={{ color: "var(--color-text)", fontWeight: "bold" }} />

                                    <Bar dataKey="cv_count" name="Số lượng CV" fill="var(--color-info-500)" radius={[5, 5, 0, 0]} barSize={26} isAnimationActive animationBegin={150} animationDuration={900} animationEasing="ease-out">
                                        
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <EmptyState compact art="chart" title="Chưa có chiến dịch nổi bật" description="Chưa ghi nhận đủ dữ liệu CV để tạo bảng xếp hạng." />
                        )}
                    </div>
                </AnalyticsCard>
            </div>

            <AnalyticsCard large>
                <AnalyticsHeader title="Sức khỏe đường ống tuyển dụng" description="Phân bổ ứng viên theo trạng thái" />

                <div className="relative h-90 w-full p-4">
                    {hasPipelineData ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={pipelineData} layout="vertical" margin={{ top: 4, right: 30, left: 8, bottom: 4 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border)" opacity={0.5} />

                                <XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} />

                                <YAxis dataKey="name" type="category" tickFormatter={(v: string) => shortLabel(v, 18)} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text)', fontSize: 11, fontWeight: 700 }} width={125} />

                                <RechartsTooltip cursor={{ fill: 'var(--color-surface-hover)', opacity: 0.5 }} contentStyle={{ borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card-bg)', boxShadow: 'var(--shadow-dropdown)', color: 'var(--color-text)', fontWeight: 'bold' }} formatter={(value: any, _name: any, props: any) => [`${value} ứng viên`, props?.payload?.name || 'Ứng viên']} itemStyle={{ color: 'var(--color-text)', fontWeight: 'bold' }} />

                                <Bar dataKey="value" name="Ứng viên" radius={[0, 6, 6, 0]} barSize={25} isAnimationActive animationBegin={250} animationDuration={900} animationEasing="ease-out">
                                    {pipelineData.map((entry: any, index: number) => (
                                        <Cell key={`pipeline-cell-${index}`} fill={entry.fill} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <EmptyState compact art="chart" title="Đường ống đang trống" description="Chưa có ứng viên được ghi nhận trong các trạng thái tuyển dụng." />
                    )}
                </div>

                <div className="px-5 pb-5">
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                        {pipelineData.map((item: any) => {
                            return (
                                <div key={item.status} className="min-w-0 border-l-2 pl-2.5" style={{ borderColor: item.fill }}>
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-bold text-text-subtle truncate">{item.name}</p>
                                        <p className="text-sm font-bold text-text leading-none mt-0.5">{item.value}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </AnalyticsCard>
        </div>
    );
}

function buildPipelineData(pipelineHealth: any[]): any[] {
    const statuses = [
        ApplicationStatus.NEW,
        ApplicationStatus.REVIEWING,
        ApplicationStatus.INTERVIEW,
        ApplicationStatus.OFFERED,
        ApplicationStatus.HIRED,
        ApplicationStatus.REJECTED,
        ApplicationStatus.WITHDRAWN,
        ApplicationStatus.EXPIRED
    ];

    const source = Array.isArray(pipelineHealth) ? pipelineHealth : [];

    return statuses.map((status) => {
        const config = APPLICATION_STATUS_CONFIG[status];

        const existing = source.find((item: any) => {
            return item?.status === status || item?.application_status === status || item?.id === status;
        });

        return {
            ...(existing || {}),
            status,
            name: config?.label || status,
            value: Number(existing?.value ?? existing?.count ?? 0),
            fill: getStatusChartColor(status)
        };
    });
}

function getStatusChartColor(status: ApplicationStatus): string {
    switch (status) {
        case ApplicationStatus.NEW:
            return '#3b7ba6';

        case ApplicationStatus.REVIEWING:
            return '#c58820';

        case ApplicationStatus.INTERVIEW:
            return '#2457d6';

        case ApplicationStatus.OFFERED:
            return '#dca23a';

        case ApplicationStatus.HIRED:
            return '#2f9169';

        case ApplicationStatus.REJECTED:
            return '#98a3b8';

        case ApplicationStatus.WITHDRAWN:
            return '#55617a';

        case ApplicationStatus.EXPIRED:
            return '#414c63';

        default:
            return '#2457d6';
    }
}

function AnalyticsCard({ children, large = false }: { children: React.ReactNode; large?: boolean }) {
    return <div className={`flex flex-col rounded-xl border border-border bg-surface ${large ? '' : 'min-h-87.5'}`}>{children}</div>;
}

function AnalyticsHeader({ title, description }: { title: string; description: string }) {
    return (
        <div className="px-5 pt-4">
            <h3 className="text-[15px] font-semibold text-text">{title}</h3>
            <p className="mt-0.5 text-xs text-text-muted">{description}</p>
        </div>
    );
}
