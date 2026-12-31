'use client';

import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend, LineChart, Line } from 'recharts';
import React from 'react';
import { chartColor } from '@/lib/chart-colors';

interface AdminAnalyticsProps {
    charts: any;
}

const tooltipStyle = {
    borderRadius: '12px',
    border: '1px solid var(--color-border)',
    backgroundColor: 'var(--color-card-bg)',
    boxShadow: 'var(--shadow-dropdown)',
    color: 'var(--color-text)',
    fontSize: '12px',
    fontWeight: 'bold' as const
};
const tooltipItemStyle = { color: 'var(--color-text)', fontWeight: 'bold' as const };

const renderCustomBarLabel = (props: any) => {
    const { x, y, width, height, value } = props;
    if (value === undefined || value === null) return null;
    return (
        <text
            x={Number(x) + Number(width) + 8}
            y={Number(y) + Number(height) / 2}
            className="fill-slate-700 dark:fill-slate-200 text-[11px] font-semibold select-none"
            dominantBaseline="central"
            textAnchor="start"
        >
            {value}
        </text>
    );
};

// Helper components for consistency
const AnalyticsCard = ({ title, description, children }: { index: number; title: string; description: string; children: React.ReactNode }) => (
    <div className="flex h-[360px] flex-col rounded-xl border border-border bg-surface p-5">
        <h3 className="text-[15px] font-semibold text-text">{title}</h3>
        <p className="mb-4 mt-0.5 text-xs text-text-muted">{description}</p>
        <div className="relative min-h-0 w-full flex-1">{children}</div>
    </div>
);

const EmptyChartState = ({ message }: { message: string }) => (
    <div className="absolute inset-0 flex items-center justify-center text-sm font-medium text-text-subtle">
        {message}
    </div>
);

export default function AdminAnalytics({ charts }: AdminAnalyticsProps) {
    if (!charts) return null;

    const getChart = (key: string) => Array.isArray(charts[key]) ? charts[key] : [];

    const growthTrend = getChart('growth_trend');
    const roleDistribution = getChart('role_distribution');
    const companyStatus = getChart('company_status');
    const jobTrend = getChart('job_trend');
    const jobsByIndustry = getChart('jobs_by_industry');
    const topSkills = getChart('top_skills');
    const systemLoad = getChart('system_load');
    const appFunnel = getChart('app_funnel');
    const subscriptionTier = getChart('subscription_tier');
    const ticketTrend = getChart('ticket_trend');
    const ticketStatus = getChart('ticket_status');
    const jobStatus = getChart('job_status');

    return (
        <section>
            <h2 className="mb-4 text-lg font-semibold text-text">Biểu đồ phân tích</h2>
            <div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    
                    {/* 1. Growth Trend */}
                    <AnalyticsCard index={0} title="Tăng trưởng người dùng & DN" description="Số lượng đăng ký mới theo thời gian">
                        {growthTrend.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={growthTrend} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                                    <defs>
                                        <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3f6ce0" stopOpacity={0.3} /><stop offset="95%" stopColor="#3f6ce0" stopOpacity={0} /></linearGradient>
                                        <linearGradient id="colorCompanies" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#2f9169" stopOpacity={0.3} /><stop offset="95%" stopColor="#2f9169" stopOpacity={0} /></linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} opacity={0.5} />
                                    <XAxis dataKey="date" stroke="var(--color-text-subtle)" fontSize={11} tickLine={false} axisLine={false} />
                                    <YAxis stroke="var(--color-text-subtle)" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                                    <RechartsTooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} />
                                    <Area type="monotone" dataKey="users" name="Người dùng mới" stroke="#3f6ce0" fillOpacity={1} fill="url(#colorUsers)" strokeWidth={2} />
                                    <Area type="monotone" dataKey="companies" name="Doanh nghiệp mới" stroke="#2f9169" fillOpacity={1} fill="url(#colorCompanies)" strokeWidth={2} />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : <EmptyChartState message="Chưa có dữ liệu" />}
                    </AnalyticsCard>

                    {/* 2. System Load (Applications) */}
                    <AnalyticsCard index={1} title="Lưu lượng ứng tuyển" description="Số CV nộp vào toàn hệ thống theo thời gian">
                        {systemLoad.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={systemLoad} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                                    <defs>
                                        <linearGradient id="colorLoad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--color-info-500)" stopOpacity={0.3} /><stop offset="95%" stopColor="var(--color-info-500)" stopOpacity={0} /></linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />
                                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11 }} allowDecimals={false} />
                                    <RechartsTooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} />
                                    <Area type="monotone" dataKey="cv_received" name="CV mới" stroke="var(--color-info-500)" strokeWidth={2.5} fill="url(#colorLoad)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : <EmptyChartState message="Chưa có dữ liệu" />}
                    </AnalyticsCard>

                    {/* 3. Job Trend */}
                    <AnalyticsCard index={2} title="Xu hướng đăng tuyển" description="Số lượng Job mới tạo theo thời gian">
                        {jobTrend.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={jobTrend} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />
                                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11 }} allowDecimals={false} />
                                    <RechartsTooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} cursor={{ fill: 'var(--color-border)', opacity: 0.2 }} />
                                    <Area type="monotone" dataKey="jobs" name="Việc làm mới" stroke="#cb4840" fillOpacity={0.15} fill="#cb4840" strokeWidth={3} />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : <EmptyChartState message="Chưa có dữ liệu" />}
                    </AnalyticsCard>

                    {/* 4. Application Funnel */}
                    <AnalyticsCard index={3} title="Phễu trạng thái ứng tuyển" description="Tỉ lệ chuyển đổi CV toàn hệ thống">
                        {appFunnel.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={appFunnel} layout="vertical" margin={{ top: 5, right: 35, left: 10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border)" opacity={0.5} />
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: 'currentColor', fontSize: 11, fontWeight: 600 }} className="text-slate-600 dark:text-slate-300" width={80} />
                                    <RechartsTooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} cursor={{ fill: 'transparent' }} />
                                    <Bar dataKey="value" name="Số lượng CV" radius={[0, 4, 4, 0]} barSize={24} label={renderCustomBarLabel}>
                                        {appFunnel.map((entry: any, index: number) => (
                                            <Cell key={`funnel-${index}`} fill={chartColor(entry.color)} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : <EmptyChartState message="Chưa có dữ liệu" />}
                    </AnalyticsCard>

                    {/* 5. Company Status (Donut) */}
                    <AnalyticsCard index={4} title="Trạng thái doanh nghiệp" description="Tỉ lệ DN đã duyệt / chờ duyệt / bị từ chối">
                        {companyStatus.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={companyStatus} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                                        {companyStatus.map((entry: any, index: number) => (
                                            <Cell key={`company-${index}`} fill={chartColor(entry.color)} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} />
                                    <Legend formatter={(v) => <span className="text-text-muted">{v}</span>} verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-subtle)' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : <EmptyChartState message="Chưa có dữ liệu" />}
                    </AnalyticsCard>

                    {/* 6. Roles Distribution (Pie) */}
                    <AnalyticsCard index={5} title="Phân bổ vai trò người dùng" description="Tỉ lệ tài khoản hệ thống">
                        {roleDistribution.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={roleDistribution} cx="50%" cy="50%" outerRadius={85} dataKey="value" stroke="none" labelLine={false} label={({ cx, cy, midAngle = 0, innerRadius = 0, outerRadius = 0, percent = 0 }: any) => {
                                        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                                        const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
                                        const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
                                        if (percent < 0.05) return null;
                                        return <text x={x} y={y} fill="white" fontSize={11} fontWeight="bold" textAnchor="middle" dominantBaseline="central">{`${(percent * 100).toFixed(0)}%`}</text>;
                                    }}>
                                        {roleDistribution.map((entry: any, index: number) => (
                                            <Cell key={`role-${index}`} fill={chartColor(entry.color)} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} />
                                    <Legend formatter={(v) => <span className="text-text-muted">{v}</span>} verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-subtle)' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : <EmptyChartState message="Chưa có dữ liệu" />}
                    </AnalyticsCard>

                    {/* 7. Subscriptions (Pie) */}
                    <AnalyticsCard index={6} title="Phân bổ gói cước" description="Tỉ lệ sử dụng gói miễn phí & trả phí">
                        {subscriptionTier.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={subscriptionTier} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                                        {subscriptionTier.map((entry: any, index: number) => (
                                            <Cell key={`sub-${index}`} fill={chartColor(entry.color)} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} />
                                    <Legend formatter={(v) => <span className="text-text-muted">{v}</span>} verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-subtle)' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : <EmptyChartState message="Chưa có dữ liệu" />}
                    </AnalyticsCard>

                    {/* 8. Top Jobs By Industry */}
                    <AnalyticsCard index={7} title="Top ngành nghề" description="Số lượng Job mở nhiều nhất">
                        {jobsByIndustry.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={jobsByIndustry} layout="vertical" margin={{ top: 5, right: 35, left: 10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border)" opacity={0.5} />
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: 'currentColor', fontSize: 11, fontWeight: 500 }} className="text-slate-600 dark:text-slate-300" width={85} />
                                    <RechartsTooltip cursor={{ fill: 'transparent' }} contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} />
                                    <Bar dataKey="value" name="Jobs" radius={[0, 4, 4, 0]} barSize={20} label={renderCustomBarLabel}>
                                        {jobsByIndustry.map((entry: any, index: number) => (
                                            <Cell key={`ind-${index}`} fill={chartColor(entry.color)} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : <EmptyChartState message="Chưa có dữ liệu" />}
                    </AnalyticsCard>

                    {/* 9. Top Skills */}
                    <AnalyticsCard index={8} title="Top 10 kỹ năng Hot" description="Các kỹ năng được yêu cầu nhiều nhất">
                        {topSkills.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={topSkills} layout="vertical" margin={{ top: 5, right: 35, left: 10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border)" opacity={0.5} />
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: 'currentColor', fontSize: 10, fontWeight: 600 }} className="text-slate-600 dark:text-slate-300" width={100} />
                                    <RechartsTooltip cursor={{ fill: 'transparent' }} contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} />
                                    <Bar dataKey="value" name="Xuất hiện" radius={[0, 4, 4, 0]} barSize={16} fill="var(--color-violet-500)" label={renderCustomBarLabel} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : <EmptyChartState message="Chưa có dữ liệu" />}
                    </AnalyticsCard>

                    {/* 10. Tickets Trend */}
                    <AnalyticsCard index={9} title="Khối lượng hỗ trợ (Tickets)" description="Số lượng yêu cầu tạo mới">
                        {ticketTrend.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={ticketTrend} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />
                                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11 }} allowDecimals={false} />
                                    <RechartsTooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} />
                                    <Line type="monotone" dataKey="tickets" name="Tickets mới" stroke="#cb4840" strokeWidth={3} activeDot={{ r: 6 }} dot={{ r: 3, fill: '#cb4840', strokeWidth: 0 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : <EmptyChartState message="Chưa có dữ liệu" />}
                    </AnalyticsCard>

                    {/* 11. Tickets Status */}
                    <AnalyticsCard index={10} title="Trạng thái Tickets" description="Phân bổ trạng thái xử lý CSKH">
                        {ticketStatus.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={ticketStatus} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                                        {ticketStatus.map((entry: any, index: number) => (
                                            <Cell key={`tick-${index}`} fill={chartColor(entry.color)} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} />
                                    <Legend formatter={(v) => <span className="text-text-muted">{v}</span>} verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-subtle)' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : <EmptyChartState message="Chưa có dữ liệu" />}
                    </AnalyticsCard>

                    {/* 12. Job Status */}
                    <AnalyticsCard index={11} title="Trạng thái việc làm" description="Tỉ lệ việc làm đang mở / đóng / nháp">
                        {jobStatus.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={jobStatus} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                                        {jobStatus.map((entry: any, index: number) => (
                                            <Cell key={`js-${index}`} fill={chartColor(entry.color)} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} />
                                    <Legend formatter={(v) => <span className="text-text-muted">{v}</span>} verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-subtle)' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : <EmptyChartState message="Chưa có dữ liệu" />}
                    </AnalyticsCard>

                </div>
            </div>
        </section>
    );
}
