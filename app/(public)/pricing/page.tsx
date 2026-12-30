'use client';

import { useState, useEffect } from 'react';
import { Building2, User } from 'lucide-react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

import PublicHeader from '@/components/layout/PublicHeader';
import PageHero from '@/components/layout/PageHero';
import PublicFooter from '@/components/layout/PublicFooter';
import { useAuthStore } from '@/store/useAuthStore';
import { UserRole } from '@/types';
import { useTranslation } from '@/store/useLanguageStore';
import { subscriptionService } from '@/features/subscription/subscription.service';
import { useSubscription } from '@/hooks/useSubscription';
import { ROUTES } from '@/constants/routes';

import PlanCard from '@/components/billing/PlanCard';
import CheckoutModal from '@/components/billing/CheckoutModal';
import DowngradeBlockedModal, { DowngradeBlockedInfo, isDowngradeBlocked } from '@/components/billing/DowngradeBlockedModal';

export default function PricingPage() {
    const { isAuthenticated, user } = useAuthStore();
    const { t } = useTranslation();
    const router = useRouter();
    const queryClient = useQueryClient();

    const [isScrolled, setIsScrolled] = useState(false);
    const [audience, setAudience] = useState<'hr' | 'applicant'>('hr');
    const [cycleFilter, setCycleFilter] = useState<'monthly' | 'yearly' | 'topup'>('monthly');
    const { data: myPlan } = useSubscription();

    const [checkoutData, setCheckoutData] = useState<any>(null);
    const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
    const [processingPlanCode, setProcessingPlanCode] = useState<string | null>(null);
    const [downgradeBlocked, setDowngradeBlocked] = useState<DowngradeBlockedInfo | null>(null);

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

    const currentPlanTier = plans.find((p: any) => p.plan_code === myPlan?.data?.current_plan_code)?.tier_level ?? (myPlan?.data?.tier_level || 0);

    const handleSubscribe = async (plan: any) => {
        if (!isAuthenticated) {
            router.push(ROUTES.REGISTER);
            return;
        }
        if (user?.role === UserRole.HR_MEMBER) {
            toast.error(t('public_pages.pricing.member_cannot_buy', undefined, 'Chỉ HR Owner mới được mua gói cước cho công ty.'));
            return;
        }

        if (plan.current_price === 0) {
            if (currentPlanTier > 0) {
                setDowngradeBlocked({
                    code: 'PLAN_DOWNGRADE_BLOCKED',
                    message: t('public_pages.pricing.downgrade_blocked', undefined, 'Không thể hạ cấp về gói miễn phí do gói hiện tại vẫn còn hạn sử dụng.'),
                    current_plan: myPlan?.data?.current_plan,
                    current_period_end: myPlan?.data?.period_end,
                    target_plan: plan.name,
                });
                return;
            }
            toast.error(t('public_pages.pricing.free_active_default', undefined, 'Gói miễn phí đã được kích hoạt mặc định.'));
            return;
        }

        try {
            setProcessingPlanCode(plan.plan_code);
            const res = await subscriptionService.createCheckoutSession(plan.plan_code);
            setCheckoutData(res.data);
            setIsCheckoutModalOpen(true);
        } catch (error: any) {
            const detail = error.response?.data?.detail;
            if (isDowngradeBlocked(detail)) {
                setDowngradeBlocked(detail);
            } else {
                toast.error(typeof detail === 'string' ? detail : t('public_pages.pricing.checkout_error', undefined, 'Không thể tạo phiên thanh toán.'));
            }
        } finally {
            setProcessingPlanCode(null);
        }
    };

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

                        {/* 2. Bộ lọc theo chu kỳ / loại gói */}
                        <div className="inline-flex items-center p-1 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
                            <button
                                onClick={() => setCycleFilter('monthly')}
                                className={`px-4 sm:px-5 py-2 text-xs sm:text-sm rounded-lg font-semibold transition-all cursor-pointer ${
                                    cycleFilter === 'monthly'
                                        ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/70 dark:border-blue-800/70'
                                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent'
                                }`}
                            >{t('public_pages.pricing.cycles.monthly', undefined, 'Gói tháng')}</button>
                            <button
                                onClick={() => setCycleFilter('yearly')}
                                className={`px-4 sm:px-5 py-2 text-xs sm:text-sm rounded-lg font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                                    cycleFilter === 'yearly'
                                        ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/70 dark:border-blue-800/70'
                                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent'
                                }`}
                            >
                                <span>{t('public_pages.pricing.cycles.yearly', undefined, 'Gói năm')}</span>
                                <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">
                                    {t('public_pages.pricing.cycles.save_20', undefined, 'Tiết kiệm 20%')}
                                </span>
                            </button>
                            <button
                                onClick={() => setCycleFilter('topup')}
                                className={`px-4 sm:px-5 py-2 text-xs sm:text-sm rounded-lg font-semibold transition-all cursor-pointer ${
                                    cycleFilter === 'topup'
                                        ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/70 dark:border-blue-800/70'
                                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent'
                                }`}
                            >{t('public_pages.pricing.cycles.topup', undefined, 'Nạp lẻ credit AI')}</button>
                        </div>
                    </div>
            </PageHero>

            {/* Danh sách Gói cước */}
            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 relative z-10">
                {isLoading ? (
                    <div role="status" aria-label={t('public_pages.pricing.loading')} className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {[1, 2, 3, 4].map((n) => <div key={n} className="h-96 animate-pulse rounded-2xl border border-border bg-surface-sunken" />)}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch justify-center">
                        {plans.filter((plan: any) => {
                            const isTopup = plan.plan_type === 'topup';
                            if (cycleFilter === 'topup') return isTopup;
                            if (isTopup) return false;
                            if (plan.billing_cycle_days === 0 && plan.current_price === 0) return true;
                            if (cycleFilter === 'monthly') return plan.billing_cycle_days === 30;
                            if (cycleFilter === 'yearly') return plan.billing_cycle_days === 365;
                            return true;
                        }).map((plan: any) => {
                            const isTopup = plan.plan_type === 'topup';
                            const isCurrentPlan = !isTopup && myPlan?.data?.current_plan_code === plan.plan_code;
                            const isDowngrade = Boolean(isAuthenticated && !isTopup && !isCurrentPlan && currentPlanTier > 0 && (plan.tier_level || 0) < currentPlanTier);

                            return (
                                <PlanCard
                                    key={plan.id || plan.plan_code}
                                    plan={plan}
                                    isCurrentPlan={isCurrentPlan}
                                    isProcessing={processingPlanCode === plan.plan_code}
                                    onSubscribe={handleSubscribe}
                                    customButtonText={isAuthenticated ? t('public_pages.pricing.btn_select', undefined, 'Chọn gói này') : t('public_pages.pricing.btn_start', undefined, 'Bắt đầu ngay')}
                                    isDowngrade={isDowngrade}
                                />
                            );
                        })}
                    </div>
                )}

                {/* A plan of your own */}
                <div className="mt-14 flex flex-col gap-5 border-t border-border pt-10 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-text">{t('public_pages.pricing.custom.title')}</h2>
                        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-text-muted">{t('public_pages.pricing.custom.desc')}</p>
                    </div>
                    <Link href={ROUTES.SUPPORT} className="inline-flex shrink-0 items-center justify-center rounded-xl border border-border-hover bg-surface px-5 py-3 text-sm font-semibold text-text transition-colors hover:border-text-subtle">{t('public_pages.pricing.custom.btn')}</Link>
                </div>
            </main>

            <PublicFooter />

            <DowngradeBlockedModal info={downgradeBlocked} onClose={() => setDowngradeBlocked(null)} />

            <CheckoutModal
                isOpen={isCheckoutModalOpen}
                onClose={() => setIsCheckoutModalOpen(false)}
                checkoutData={checkoutData}
                onSuccess={() => {
                    setIsCheckoutModalOpen(false);
                    queryClient.invalidateQueries({ queryKey: ['my-subscription'] });
                }}
            />
        </div>
    );
}