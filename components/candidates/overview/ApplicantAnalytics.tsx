'use client';

import { chartColor } from '@/lib/chart-colors';
import { EmptyState } from '@/components/ui/EmptyState';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, AreaChart, Area, Cell } from 'recharts';
import { useTranslation } from '@/store/useLanguageStore';

interface ApplicantAnalyticsProps {
    metrics: any;
}

export default function ApplicantAnalytics({ metrics }: ApplicantAnalyticsProps) {
    const { t } = useTranslation();
    if (!metrics) return null;

    const { funnel, ai_radar, activity_trend } = metrics.charts || {};

    const hasFunnelData = Array.isArray(funnel) && funnel.length > 0;
    const hasRadarData = Array.isArray(ai_radar) && ai_radar.length > 0;
    const hasActivityData = Array.isArray(activity_trend) && activity_trend.length > 0;

    return (
        <div className="space-y-6">
            <h2 className="text-lg font-semibold text-text">{t('applicant.overview.analytics.title')}</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <AnalyticsCard>
                    <AnalyticsHeader title={t('applicant.overview.analytics.funnel')} description={t('applicant.overview.analytics.funnel_desc')} />

                    <div className="relative flex-1 min-h-[350px] w-full p-4">
                        {hasFunnelData ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={funnel} layout="vertical" barCategoryGap="20%" margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border)" opacity={0.5} />
                                    <XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} />
                                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text)', fontSize: 11, fontWeight: 700 }} width={95} />
                                    <RechartsTooltip cursor={{ fill: 'var(--color-surface-hover)', opacity: 0.5 }} labelStyle={{ color: 'var(--color-text)', fontWeight: 700 }} itemStyle={{ color: 'var(--color-text)', fontWeight: 700 }} contentStyle={{ borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card-bg)', boxShadow: 'var(--shadow-dropdown)' }} />
                                    <Bar dataKey="value" name={t('applicant.overview.analytics.count')} radius={[0, 6, 6, 0]} barSize={18} isAnimationActive animationBegin={100} animationDuration={900} animationEasing="ease-out">
                                        {funnel.map((entry: any, index: number) => (
                                            <Cell key={`funnel-cell-${index}`} fill={chartColor(entry.fill)} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <EmptyState compact art="chart" title={t('applicant.overview.analytics.funnel_empty')} description={t('applicant.overview.analytics.funnel_empty_desc')} />
                        )}
                    </div>
                </AnalyticsCard>

                <AnalyticsCard>
                    <AnalyticsHeader title={t('applicant.overview.analytics.radar')} description={t('applicant.overview.analytics.radar_desc')} />

                    <div className="relative flex-1 min-h-75 w-full p-4">
                        {hasRadarData ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={ai_radar}>
                                    <PolarGrid stroke="var(--color-border)" opacity={0.5} />
                                    <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} />
                                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                    <Radar name={t('applicant.overview.analytics.match_score')} dataKey="A" stroke="var(--color-info-500)" fill="var(--color-info-500)" fillOpacity={0.3} strokeWidth={2} isAnimationActive animationBegin={150} animationDuration={900} animationEasing="ease-out" />
                                    <RechartsTooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card-bg)', boxShadow: 'var(--shadow-dropdown)', color: 'var(--color-text)', fontWeight: 'bold' }} />
                                </RadarChart>
                            </ResponsiveContainer>
                        ) : (
                            <EmptyState compact art="chart" title={t('applicant.overview.analytics.radar_empty')} description={t('applicant.overview.analytics.radar_empty_desc')} />
                        )}
                    </div>
                </AnalyticsCard>
            </div>

            <AnalyticsCard large>
                <AnalyticsHeader title={t('applicant.overview.analytics.activity')} description={t('applicant.overview.analytics.activity_desc')} />

                <div className="relative h-85 w-full p-4">
                    {hasActivityData ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={activity_trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorApplied" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--color-success-500)" stopOpacity={0.22} />
                                        <stop offset="95%" stopColor="var(--color-success-500)" stopOpacity={0} />
                                    </linearGradient>
                                </defs>

                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />

                                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} dy={10} />

                                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11, fontWeight: 600 }} />

                                <RechartsTooltip cursor={{ stroke: 'var(--color-success-500)', strokeWidth: 1, strokeDasharray: '4 4' }} contentStyle={{ borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card-bg)', boxShadow: 'var(--shadow-dropdown)', color: 'var(--color-text)', fontWeight: 'bold' }} />

                                <Area type="monotone" dataKey="applied" name={t('applicant.overview.analytics.applied')} stroke="var(--color-success-500)" strokeWidth={2.5} fillOpacity={1} fill="url(#colorApplied)" isAnimationActive animationBegin={200} animationDuration={900} animationEasing="ease-out" />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <EmptyState compact art="chart" title={t('applicant.overview.analytics.activity_empty')} description={t('applicant.overview.analytics.activity_empty_desc')} />
                    )}
                </div>
            </AnalyticsCard>
        </div>
    );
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
