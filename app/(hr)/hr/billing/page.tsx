'use client';

import { useState } from 'react';
import { Zap, ShieldCheck } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useSubscription } from '@/hooks/useSubscription';
import { useSubscriptionPlans } from '@/hooks/useSubscriptionPlans';
import { subscriptionService } from '@/features/subscription/subscription.service';
import { useAuthStore } from '@/store/useAuthStore';
import { UserRole } from '@/types';
import CheckoutModal from '@/components/billing/CheckoutModal';
import DowngradeBlockedModal, { DowngradeBlockedInfo, isDowngradeBlocked } from '@/components/billing/DowngradeBlockedModal';
import PlanCard from '@/components/billing/PlanCard';
import BillingLedger from '@/components/billing/BillingLedger';
import OrderHistory from '@/components/billing/OrderHistory';

const CREDIT_SOURCE_LABELS: Record<string, string> = {
    subscription: 'credit theo gói',
    topup: 'credit mua lẻ',
    admin: 'credit được tặng',
    free: 'credit miễn phí',
    legacy: 'credit cũ',
};

export default function HrBillingPage() {
    const queryClient = useQueryClient();
    const { user } = useAuthStore();
    const { data: myPlanRes, isLoading: isMyPlanLoading } = useSubscription();
    const { data: plansRes, isLoading: isPlansLoading } = useSubscriptionPlans('hr');


    const { data: txRes, isLoading: isTxLoading } = useQuery({
        queryKey: ['transactions'],
        queryFn: () => subscriptionService.getTransactions(),
    });

    const { data: ordersRes, isLoading: isOrdersLoading } = useQuery({
        queryKey: ['orders'],
        queryFn: () => subscriptionService.getOrders(),
    });

    const planInfo = myPlanRes?.data;
    const plans = plansRes?.data || [];
    const orders = ordersRes?.data || [];
    const transactions = txRes?.data || [];
    const creditBreakdown: any[] = planInfo?.credits?.breakdown || [];

    const [checkoutData, setCheckoutData] = useState<any>(null);
    const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
    const [processingPlanCode, setProcessingPlanCode] = useState<string | null>(null);
    const [downgradeBlocked, setDowngradeBlocked] = useState<DowngradeBlockedInfo | null>(null);
    const [cycleFilter, setCycleFilter] = useState<'monthly' | 'yearly' | 'topup'>('monthly');

    // Mua gói tiêu tiền của công ty nên chỉ HR Owner được làm (kể cả khi Owner đang ở chế độ Member).
    const isMember = user?.role === UserRole.HR_MEMBER;

    const currentPlanTier = plans.find((p: any) => p.plan_code === planInfo?.current_plan_code)?.tier_level ?? (planInfo?.tier_level || 0);

    if (isMyPlanLoading || isPlansLoading) {
        return (
            <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    const handleSubscribe = async (plan: any) => {
        if (isMember) {
            toast.error('Chỉ HR Owner mới được mua gói cước cho công ty.');
            return;
        }
        if (plan.current_price === 0) {
            if (currentPlanTier > 0) {
                setDowngradeBlocked({
                    code: 'PLAN_DOWNGRADE_BLOCKED',
                    message: 'Không thể hạ cấp về gói Miễn phí do gói hiện tại vẫn còn hạn sử dụng.',
                    current_plan: planInfo?.current_plan,
                    current_period_end: planInfo?.period_end,
                    target_plan: plan.name,
                });
                return;
            }
            toast.error('Gói miễn phí đã được kích hoạt mặc định.');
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
                toast.error(typeof detail === 'string' ? detail : 'Không thể tạo phiên thanh toán.');
            }
        } finally {
            setProcessingPlanCode(null);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-8">

            {/* HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div>
                    <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Quản lý Gói cước & Credit</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {isMember
                            ? 'Bạn đang xem với quyền HR Member. Chỉ HR Owner của công ty mới được mua hoặc nâng cấp gói.'
                            : 'Nâng cấp không gian làm việc để mở khóa toàn bộ sức mạnh AI.'}
                    </p>
                </div>
            </div>

            {/* TRẠNG THÁI */}
            <div className="bg-primary-50/50 dark:bg-primary-900/10 border-2 border-primary-200 dark:border-primary-800/50 rounded-3xl p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 blur-3xl rounded-full translate-x-1/3 -translate-y-1/3 pointer-events-none"></div>
                <div className="relative z-5 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    <div>
                        <p className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase tracking-wider mb-1">Gói Doanh nghiệp hiện tại</p>
                        <h2 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-2">
                            {planInfo?.current_plan || 'Đang tải...'}
                            {planInfo?.current_plan_code !== 'hr_free' && (
                                <ShieldCheck className="w-6 h-6 text-primary-500" />
                            )}
                        </h2>
                        {planInfo && (
                            <p className="text-sm font-medium text-slate-500 mt-2">
                                Thời hạn: <span className="font-bold text-slate-700 dark:text-slate-300">
                                    {planInfo.period_end ? new Date(planInfo.period_end).toLocaleDateString('vi-VN') : 'Vĩnh viễn'}
                                </span>
                            </p>
                        )}
                    </div>
                    <div>
                        <p className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase tracking-wider mb-1">Credit AI khả dụng</p>
                        <div className="flex items-center gap-2">
                            <Zap className="w-8 h-8 text-amber-500" fill="currentColor" />
                            <h2 className="text-3xl font-black text-slate-800 dark:text-white">{planInfo?.credits_remaining || 0}</h2>
                        </div>
                        {creditBreakdown.length > 0 && (
                            <ul className="mt-3 space-y-1">
                                {creditBreakdown.map((item: any) => (
                                    <li key={item.grant_id} className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                        <span className="font-bold text-slate-700 dark:text-slate-300">{item.remaining}</span>{' '}
                                        {CREDIT_SOURCE_LABELS[item.source] || item.source}
                                        {' · '}
                                        {item.expires_at ? `hết hạn ${new Date(item.expires_at).toLocaleDateString('vi-VN')}` : 'không hết hạn'}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>

            {/* BỘ LỌC CHU KỲ / LOẠI GÓI (Đồng bộ với /pricing) */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
                <div>
                    <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight">Chọn gói dịch vụ phù hợp</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Linh hoạt nâng cấp hoặc bổ sung credit theo nhu cầu tuyển dụng thực tế.</p>
                </div>
                <div className="inline-flex items-center p-1 bg-white/90 dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs backdrop-blur-md">
                    <button
                        onClick={() => setCycleFilter('monthly')}
                        className={`px-4 sm:px-5 py-2 text-xs sm:text-sm rounded-xl font-bold transition-all cursor-pointer ${
                            cycleFilter === 'monthly'
                                ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/70 dark:border-blue-800/70 shadow-2xs'
                                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent'
                        }`}
                    >
                        Gói Tháng
                    </button>
                    <button
                        onClick={() => setCycleFilter('yearly')}
                        className={`px-4 sm:px-5 py-2 text-xs sm:text-sm rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                            cycleFilter === 'yearly'
                                ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/70 dark:border-blue-800/70 shadow-2xs'
                                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent'
                        }`}
                    >
                        <span>Gói Năm</span>
                        <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">
                            Tiết kiệm 20%
                        </span>
                    </button>
                    <button
                        onClick={() => setCycleFilter('topup')}
                        className={`px-4 sm:px-5 py-2 text-xs sm:text-sm rounded-xl font-bold transition-all cursor-pointer ${
                            cycleFilter === 'topup'
                                ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/70 dark:border-blue-800/70 shadow-2xs'
                                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent'
                        }`}
                    >
                        Nạp Lẻ Credit AI
                    </button>
                </div>
            </div>

            {/* LƯỚI GÓI CƯỚC */}
            <div id="pricing-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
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
                    const isCurrentPlan = !isTopup && planInfo?.current_plan_code === plan.plan_code;
                    const isDowngrade = !isTopup && !isCurrentPlan && currentPlanTier > 0 && (plan.tier_level || 0) < currentPlanTier;

                    return (
                        <PlanCard
                            key={plan.plan_code}
                            plan={plan}
                            isCurrentPlan={isCurrentPlan}
                            isProcessing={processingPlanCode === plan.plan_code}
                            onSubscribe={handleSubscribe}
                            customButtonText="Nâng cấp ngay"
                            isDowngrade={isDowngrade}
                        />
                    );
                })}
            </div>

            {/* LỊCH SỬ ĐƠN HÀNG */}
            <OrderHistory orders={orders} isLoading={isOrdersLoading} />

            {/* NHẬT KÝ SỬ DỤNG CREDIT AI */}
            <BillingLedger transactions={transactions} isLoading={isTxLoading} showUser />


            <DowngradeBlockedModal info={downgradeBlocked} onClose={() => setDowngradeBlocked(null)} />

            <CheckoutModal
                isOpen={isCheckoutModalOpen}
                onClose={() => setIsCheckoutModalOpen(false)}
                checkoutData={checkoutData}
                onSuccess={() => {
                    setIsCheckoutModalOpen(false);
                    queryClient.invalidateQueries({ queryKey: ['my-subscription'] });
                    queryClient.invalidateQueries({ queryKey: ['orders'] });
                    queryClient.invalidateQueries({ queryKey: ['transactions'] });
                }}
            />
        </div>
    );
}