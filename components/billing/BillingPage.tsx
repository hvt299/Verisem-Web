'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSubscription } from '@/hooks/useSubscription';
import { useSubscriptionPlans } from '@/hooks/useSubscriptionPlans';
import { usePlanCheckout } from '@/hooks/usePlanCheckout';
import { subscriptionService } from '@/features/subscription/subscription.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { UserRole } from '@/types';
import BillingLedger from '@/components/billing/BillingLedger';
import ComingSoon from '@/components/billing/ComingSoon';
import CurrentPlan from '@/components/billing/CurrentPlan';
import CustomPlan from '@/components/billing/CustomPlan';
import OrderHistory from '@/components/billing/OrderHistory';
import { PlanPicker } from '@/components/billing/PlanPicker';
import RefundRequestDialog from '@/components/billing/RefundRequestDialog';
import DashboardSkeleton from '@/components/ui/DashboardSkeleton';
import LoadError from '@/components/ui/LoadError';

/** Plan, plan changes, orders and credits: the same screen for a company and for a candidate. */
export default function BillingPage({ target }: { target: 'hr' | 'applicant' }) {
    const { t } = useTranslation();
    const role = useAuthStore(s => s.user?.role);
    const { data: mineRes, isLoading: isMineLoading, isError: isMineError, refetch: refetchMine } = useSubscription();
    const { data: plansRes, isLoading: isPlansLoading, isError: isPlansError, refetch: refetchPlans } = useSubscriptionPlans(target);
    const { data: txRes, isLoading: isTxLoading, isError: isTxError, refetch: refetchTx } = useQuery({ queryKey: ['transactions'], queryFn: subscriptionService.getTransactions });
    const { data: ordersRes, isLoading: isOrdersLoading, isError: isOrdersError, refetch: refetchOrders } = useQuery({ queryKey: ['orders'], queryFn: subscriptionService.getOrders });
    const { subscribe, processingPlanCode, dialogs } = usePlanCheckout();
    const [cancelling, setCancelling] = useState(false);

    if (isMineLoading || isPlansLoading) return <DashboardSkeleton label={t('common.ui.loading')} />;
    if (isMineError || isPlansError) return <LoadError onRetry={() => { refetchMine(); refetchPlans(); refetchTx(); refetchOrders(); }} />;

    const mine = mineRes?.data, orders: any[] = ordersRes?.data || [];
    const isMember = role === UserRole.HR_MEMBER;
    const next = mine?.scheduled && orders.find(o => o.order_code === mine.scheduled.order_code);
    const canCancel = !isMember && next?.refundable?.plan > 0;

    return (
        <div className="space-y-6 pb-8">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight text-text">{t(`billing.page.${target}_title`)}</h1>
                <p className="mt-1 text-sm text-text-muted">{t(isMember ? 'billing.page.member' : `billing.page.${target}_subtitle`)}</p>
            </div>
            <CurrentPlan mine={mine} title={t(`billing.page.${target}_plan`)} onCancelScheduled={canCancel ? () => setCancelling(true) : undefined} />
            <PlanPicker plans={plansRes?.data || []} mine={mine} processing={processingPlanCode} onSubscribe={subscribe} chooseLabel={t('billing.plan_card.choose')} />
            {role === UserRole.HR_OWNER && <CustomPlan currentPlanCode={mine?.current_plan_code} processing={processingPlanCode} onSubscribe={subscribe} />}
            <ComingSoon target={target} />
            <OrderHistory orders={orders} isLoading={isOrdersLoading} onRetry={isOrdersError ? refetchOrders : undefined} scheduledCode={mine?.scheduled?.order_code} />
            <BillingLedger transactions={txRes?.data || []} isLoading={isTxLoading} onRetry={isTxError ? refetchTx : undefined} showUser={target === 'hr'} />
            {dialogs}
            {cancelling && next && <RefundRequestDialog order={next} scheduled onClose={() => setCancelling(false)} />}
        </div>
    );
}
