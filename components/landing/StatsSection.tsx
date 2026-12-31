'use client';

import { useEffect, useState } from 'react';
import Counter from '@/components/ui/Counter';
import { systemService } from '@/features/system/system.service';
import { useTranslation } from '@/store/useLanguageStore';

export default function StatsSection() {
    const { t } = useTranslation();
    const [statsData, setStatsData] = useState({
        total_candidates: 0,
        total_companies: 0,
        total_jobs: 0,
        success_rate: 0,
    });

    useEffect(() => {
        systemService
            .getStatistics()
            .then((data) => {
                setStatsData({
                    total_candidates: data.total_candidates || 0,
                    total_companies: data.total_companies || 0,
                    total_jobs: data.total_jobs || 0,
                    success_rate: data.success_rate || 0,
                });
            })
            .catch(console.error);
    }, []);

    const stats = [
        {
            label: t('landing.stats.applications', undefined, 'Ứng viên hoạt động'),
            value: statsData.total_candidates,
            suffix: statsData.total_candidates > 10 ? '+' : '',
        },
        {
            label: t('landing.stats.verified_companies', undefined, 'Doanh nghiệp tin dùng'),
            value: statsData.total_companies,
            suffix: statsData.total_companies > 10 ? '+' : '',
        },
        {
            label: t('landing.stats.active_jobs', undefined, 'Việc làm đang mở'),
            value: statsData.total_jobs,
            suffix: statsData.total_jobs > 10 ? '+' : '',
        },
        {
            label: t('landing.stats.match_rate', undefined, 'Tỷ lệ kết nối thành công'),
            value: statsData.success_rate,
            suffix: '%',
        },
    ];

    return (
        <section className="border-y border-border bg-surface py-10">
            <dl className="mx-auto grid max-w-7xl grid-cols-2 px-4 sm:px-6 lg:px-8 gap-x-6 gap-y-8 md:grid-cols-4">
                {stats.map((stat) => (
                    <div key={stat.label} className="flex flex-col-reverse justify-end">
                        <dt className="mt-1 text-sm text-text-muted">{stat.label}</dt>
                        <dd className="text-3xl font-bold tracking-tight text-text sm:text-4xl"><Counter value={stat.value} suffix={stat.suffix} /></dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}
