'use client';

import { chartColor } from '@/lib/chart-colors';
import { EmptyState } from '@/components/ui/EmptyState';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, AreaChart, Area, PieChart, Pie } from 'recharts';

export default function MemberAnalytics({ charts }: { charts: any }) {
    if (!charts) return null;

    const { daily_assigned_cvs, ai_score_histogram, status_distribution } = charts;

    const hasVelocityData = Array.isArray(daily_assigned_cvs) && daily_assigned_cvs.some((d: any) => d.count > 0);
    const hasAiScoreData = Array.isArray(ai_score_histogram) && ai_score_histogram.some((d: any) => d.value > 0);
    const hasStatusData = Array.isArray(status_distribution) && status_distribution.some((d: any) => d.value > 0);
    const hasTimeData = Array.isArray(charts.time_in_stage) && charts.time_in_stage.some((d: any) => d.days > 0);
    const hasFunnelData = Array.isArray(charts.personal_funnel) && charts.personal_funnel.some((d: any) => d.value > 0);

    return (
        <div className="space-y-6">
            <h2 className="text-lg font-semibold text-text">Báo cáo cá nhân</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <AnalyticsCard>
                    <AnalyticsHeader title="Tốc độ xử lý hồ sơ" description="Số lần bạn chuyển trạng thái hồ sơ mỗi ngày, 14 ngày gần nhất" />

                    <div className="relative h-[300px] w-full p-4">
                        {hasVelocityData ? (
                            <>

                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={daily_assigned_cvs} margin={{ top: 10, right: 10, left: -20, bottom: 4 }}>
                                        <defs>
                                            <linearGradient id="memberVelocityGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="var(--color-primary-500)" stopOpacity={0.25} />
                                                <stop offset="95%" stopColor="var(--color-primary-500)" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>

                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />

                                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} dy={10} />

                                        <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} />

                                        <RechartsTooltip cursor={{ stroke: 'var(--color-primary-500)', strokeWidth: 1, strokeDasharray: '4 4' }} contentStyle={{ borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card-bg)', boxShadow: 'var(--shadow-dropdown)', color: 'var(--color-text)', fontWeight: 'bold' }}  itemStyle={{ color: "var(--color-text)", fontWeight: "bold" }} />

                                        <Area type="monotone" dataKey="count" name="Đã xử lý" stroke="var(--color-primary-500)" strokeWidth={2.5} fillOpacity={1} fill="url(#memberVelocityGradient)" dot={{ r: 3, fill: 'var(--color-primary-500)', strokeWidth: 2, stroke: 'var(--color-card-bg)' }} activeDot={{ r: 5, fill: 'var(--color-primary-500)', strokeWidth: 2, stroke: 'var(--color-card-bg)' }} isAnimationActive animationBegin={100} animationDuration={900} animationEasing="ease-out" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </>
                        ) : (
                            <EmptyState compact art="chart" title="Chưa có dữ liệu xử lý" description="Dữ liệu sẽ xuất hiện khi bạn bắt đầu xử lý hồ sơ ứng viên." />
                        )}
                    </div>
                </AnalyticsCard>

                <AnalyticsCard>
                    <AnalyticsHeader title="Chất lượng CV được giao" description="Phân bố điểm AI của các hồ sơ đang được bạn phụ trách" />

                    <div className="relative h-[300px] w-full p-4">
                        {hasAiScoreData ? (
                            <>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={ai_score_histogram} margin={{ top: 10, right: 8, left: -20, bottom: 4 }}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="var(--color-border)" opacity={0.5} />

                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} dy={10} />

                                        <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} />

                                        <RechartsTooltip cursor={{ fill: 'var(--color-surface-hover)', opacity: 0.5 }} contentStyle={{ borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card-bg)', boxShadow: 'var(--shadow-dropdown)', color: 'var(--color-text)', fontWeight: 'bold' }}  itemStyle={{ color: "var(--color-text)", fontWeight: "bold" }} />

                                        <Bar dataKey="value" name="Số lượng CV" radius={[5, 5, 0, 0]} barSize={30} isAnimationActive animationBegin={150} animationDuration={900} animationEasing="ease-out">
                                            {ai_score_histogram.map((entry: any, index: number) => (
                                                <Cell key={`ai-score-cell-${index}`} fill={chartColor(entry.color, '') || getScoreColor(index, ai_score_histogram.length)} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </>
                        ) : (
                            <EmptyState compact art="chart" title="Chưa có dữ liệu điểm AI" description="Dữ liệu sẽ xuất hiện khi hệ thống có hồ sơ được giao cho bạn." />
                        )}
                    </div>
                </AnalyticsCard>
            </div>

            <AnalyticsCard large>
                <AnalyticsHeader title="Phân bổ trạng thái hồ sơ" description="Tình trạng các hồ sơ ứng viên bạn đang quản lý" />

                <div className="relative h-90 w-full p-4">
                    {hasStatusData ? (
                        <div className="relative w-full h-full">

                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={status_distribution} cx="50%" cy="50%" innerRadius={72} outerRadius={112} paddingAngle={4} dataKey="value" stroke="var(--color-card-bg)" strokeWidth={2} isAnimationActive animationBegin={100} animationDuration={900} animationEasing="ease-out">
                                        {status_distribution.map((entry: any, index: number) => (
                                            <Cell key={`status-cell-${index}`} fill={chartColor(entry.color, '') || getStatusColor(index)} />
                                        ))}
                                    </Pie>

                                    <RechartsTooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card-bg)', boxShadow: 'var(--shadow-dropdown)', color: 'var(--color-text)', fontWeight: 'bold' }}  itemStyle={{ color: "var(--color-text)", fontWeight: "bold" }} />
                                </PieChart>
                            </ResponsiveContainer>

                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="text-center">
                                    <p className="text-3xl font-bold text-text">{getTotalValue(status_distribution)}</p>
                                    <p className="text-[11px] font-bold text-text-subtle mt-1">Tổng hồ sơ</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <EmptyState compact art="chart" title="Chưa có dữ liệu trạng thái" description="Dữ liệu sẽ xuất hiện khi bạn bắt đầu quản lý hồ sơ ứng viên." />
                    )}
                </div>

                {hasStatusData && (
                    <div className="px-5 pb-5">
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                            {status_distribution.map((item: any, index: number) => (
                                <div key={`status-summary-${index}`} className="group/status flex items-center gap-2 px-2.5 py-2 rounded-xl bg-background border border-border hover:border-border-hover hover:shadow-sm transition-all duration-200">
                                    <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: chartColor(item.color, '') || getStatusColor(index) }} />

                                    <div className="min-w-0">
                                        <p className="text-[11px] font-bold text-text-subtle truncate">{item.name || item.label || 'Trạng thái'}</p>
                                        <p className="text-sm font-bold text-text leading-none mt-0.5">{Number(item.value ?? item.count ?? 0)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </AnalyticsCard>

                <AnalyticsCard>
                    <AnalyticsHeader title="Thời gian xử lý" description="Số ngày trung bình từ lúc nộp đến khi hồ sơ được xử lý lần đầu" />
                    <div className="relative h-[300px] w-full p-4">
                        {hasTimeData ? (
                            <>
                                <ResponsiveContainer width="100%" height="100%">
                                                                        <AreaChart data={charts.time_in_stage} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="timeGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="var(--color-info-500)" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="var(--color-info-500)" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />
                                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} />
                                        <RechartsTooltip cursor={{ stroke: 'var(--color-info-500)', strokeWidth: 1, strokeDasharray: '4 4' }} contentStyle={{ borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card-bg)', boxShadow: 'var(--shadow-dropdown)', fontWeight: 'bold', color: 'var(--color-text)' }}  itemStyle={{ color: "var(--color-text)", fontWeight: "bold" }} />
                                        <Area type="monotone" dataKey="days" name="Số ngày" stroke="var(--color-info-500)" strokeWidth={3} fillOpacity={1} fill="url(#timeGradient)" dot={{ r: 4, fill: 'var(--color-info-500)', strokeWidth: 2, stroke: 'var(--color-card-bg)' }} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </>
                        ) : (
                            <EmptyState compact art="chart" title="Chưa có dữ liệu thời gian" description="Chưa có đủ dữ liệu." />
                        )}
                    </div>
                </AnalyticsCard>

                <AnalyticsCard>
                    <AnalyticsHeader title="Tỷ lệ chuyển đổi cá nhân" description="Phễu lọc ứng viên cá nhân" />
                    <div className="relative h-[300px] w-full p-4">
                        {hasFunnelData ? (
                            <>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={charts.personal_funnel} margin={{ top: 10, right: 8, left: -20, bottom: 4 }}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="var(--color-border)" opacity={0.5} />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} />
                                        <RechartsTooltip cursor={{ fill: 'var(--color-surface-hover)', opacity: 0.5 }} contentStyle={{ borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card-bg)', boxShadow: 'var(--shadow-dropdown)', color: 'var(--color-text)', fontWeight: 'bold' }}  itemStyle={{ color: "var(--color-text)", fontWeight: "bold" }} />
                                        <Bar dataKey="value" name="Số lượng" radius={[5, 5, 0, 0]} barSize={26}>
                                            {charts.personal_funnel.map((entry: any, index: number) => (
                                                <Cell key={`cell-${index}`} fill={chartColor(entry.color)} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </>
                        ) : (
                            <EmptyState compact art="chart" title="Chưa có dữ liệu phễu" description="Chưa có đủ dữ liệu." />
                        )}
                    </div>
                </AnalyticsCard>
        </div>
    );
}

function getTotalValue(data: any[]): number {
    return data.reduce((total, item) => total + Number(item?.value ?? item?.count ?? 0), 0);
}

function getScoreColor(index: number, length: number): string {
    if (length <= 1) return '#2457d6';

    const colors = ['#cb4840', '#dca23a', '#c5ccd8', '#6ea2c6', '#3f6ce0', '#2457d6', '#1d47b0'];
    return colors[Math.min(index, colors.length - 1)];
}

function getStatusColor(index: number): string {
    const colors = ['#3b7ba6', '#c58820', '#2457d6', '#dca23a', '#2f9169', '#98a3b8', '#66728b', '#414c63'];
    return colors[index % colors.length];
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
