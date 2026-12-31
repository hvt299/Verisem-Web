'use client';

import { useState, useEffect } from 'react';
import { Building2, User } from 'lucide-react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import PublicHeader from '@/components/layout/PublicHeader';
import PageHero from '@/components/layout/PageHero';
import PublicFooter from '@/components/layout/PublicFooter';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { subscriptionService } from '@/features/subscription/subscription.service';
import { useSubscription } from '@/hooks/useSubscription';
import { ROUTES } from '@/constants/routes';
import { UserRole } from '@/types';

import ComingSoon from '@/components/billing/ComingSoon';
import { CycleTabs, PlanGrid, type PlanCycle } from '@/components/billing/PlanPicker';
import { usePlanCheckout } from '@/hooks/usePlanCheckout';

/** Opens the request form of the HR billing page. */
const QUOTE_PAGE = '/hr/billing?quote=1';

export default function PricingPage() {
    const { isAuthenticated, user } = useAuthStore();
    const { t } = useTranslation();
    const router = useRouter();

    const [isScrolled, setIsScrolled] = useState(false);
    const [audience, setAudience] = useState<'hr' | 'applicant'>('hr');
    const [cycleFilter, setCycleFilter] = useState<PlanCycle>('monthly');
    const { data: myPlan } = useSubscription();


    const { data: plansRes, isLoading } = useQuery({
        queryKey: ['subscription-plans', audience],
        queryFn: () => subscriptionService.getPlans(audience),
    });

    const plans = plansRes?.data || [];

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const mine = myPlan?.data;
    const { subscribe, processingPlanCode, dialogs } = usePlanCheckout();

    const handleSubscribe = (plan: any) => isAuthenticated ? subscribe(plan) : router.push(ROUTES.REGISTER);

    return (
        <div className="font-sans min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors duration-300">
            <PublicHeader isScrolled={isScrolled} isAuthenticated={isAuthenticated} user={user} />

            {/* Khối Hero Banner Tích hợp Background Image & Glows */}
            <PageHero
                title={`${t('public_pages.pricing.hero.title_prefix')} ${t('public_pages.pricing.hero.title_highlight')}`}
                description={t('public_pages.pricing.hero.desc', undefined, 'Đầu tư thông minh, tối ưu chi phí tuyển dụng và phát triển sự nghiệp cùng hệ thống AI Verisem.')}
            >
                    {/* Bộ lọc sắp xếp lại: 1. Theo đối tượng người dùng, 2. Theo loại gói & chu kỳ */}
                    <div className="flex flex-wrap items-center gap-3">
                        {/* 1. Bộ lọc theo đối tượng người dùng */}
                        <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800/90 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs">
                            <button
                                onClick={() => setAudience('hr')}
                                className={`flex items-center gap-2 px-4 sm:px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-300 cursor-pointer ${
                                    audience === 'hr'
                                        ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                }`}
                            >
                                <Building2 className="w-4 h-4" />
                                <span>{t('public_pages.pricing.audience.hr', undefined, 'Nhà tuyển dụng')}</span>
                            </button>
                            <button
                                onClick={() => setAudience('applicant')}
                                className={`flex items-center gap-2 px-4 sm:px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-300 cursor-pointer ${
                                    audience === 'applicant'
                                        ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                }`}
                            >
                                <User className="w-4 h-4" />
                                <span>{t('public_pages.pricing.audience.applicant', undefined, 'Ứng viên')}</span>
                            </button>
                        </div>

                        <CycleTabs value={cycleFilter} onChange={setCycleFilter} />
                    </div>
            </PageHero>

            {/* Danh sách Gói cước */}
            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 relative z-10">
                {isLoading ? (
                    <div role="status" aria-label={t('public_pages.pricing.loading')} className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {[1, 2, 3, 4].map((n) => <div key={n} className="h-96 animate-pulse rounded-2xl border border-border bg-surface-sunken" />)}
                    </div>
                ) : (
                    <PlanGrid
                        plans={plans}
                        cycle={cycleFilter}
                        onCycle={setCycleFilter}
                        mine={mine && (mine.entity_type === 'company') === (audience === 'hr') ? mine : undefined}
                        processing={processingPlanCode}
                        onSubscribe={handleSubscribe}
                        chooseLabel={t(isAuthenticated ? 'public_pages.pricing.btn_select' : 'public_pages.pricing.btn_start')}
                    />
                )}

                <div className="mt-10"><ComingSoon target={audience} /></div>

                {/* A plan of your own */}
                <div className="mt-14 flex flex-col gap-5 border-t border-border pt-10 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-text">{t('public_pages.pricing.custom.title')}</h2>
                        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-text-muted">{t('public_pages.pricing.custom.desc')}</p>
                    </div>
                    <Link href={!isAuthenticated ? ROUTES.LOGIN : user?.role === UserRole.HR_OWNER ? QUOTE_PAGE : ROUTES.SUPPORT} className="inline-flex shrink-0 items-center justify-center rounded-xl border border-border-hover bg-surface px-5 py-3 text-sm font-semibold text-text transition-colors hover:border-text-subtle">{t('public_pages.pricing.custom.btn')}</Link>
                </div>
            </main>

            <PublicFooter />

            {dialogs}
        </div>
    );
}