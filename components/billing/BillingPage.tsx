'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useSubscription } from '@/hooks/useSubscription';
import { useSubscriptionPlans } from '@/hooks/useSubscriptionPlans';
import { usePlanCheckout } from '@/hooks/usePlanCheckout';
import { subscriptionService } from '@/features/subscription/subscription.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { UserRole } from '@/types';
import BillingLedger from '@/components/billing/BillingLedger';
import CurrentPlan from '@/components/billing/CurrentPlan';
import CustomPlan from '@/components/billing/CustomPlan';
import OrderHistory from '@/components/billing/OrderHistory';
import { PlanPicker } from '@/components/billing/PlanPicker';
import RefundRequestDialog from '@/components/billing/RefundRequestDialog';

/** Plan, plan changes, orders and credits: the same screen for a company and for a candidate. */
export default function BillingPage({ target }: { target: 'hr' | 'applicant' }) {
    const { t } = useTranslation();
    const role = useAuthStore(s => s.user?.role);
    const { data: mineRes, isLoading: isMineLoading } = useSubscription();
    const { data: plansRes, isLoading: isPlansLoading } = useSubscriptionPlans(target);
    const { data: txRes, isLoading: isTxLoading } = useQuery({ queryKey: ['transactions'], queryFn: subscriptionService.getTransactions });
    const { data: ordersRes, isLoading: isOrdersLoading } = useQuery({ queryKey: ['orders'], queryFn: subscriptionService.getOrders });
    const { subscribe, processingPlanCode, dialogs } = usePlanCheckout();
    const [cancelling, setCancelling] = useState(false);

    if (isMineLoading || isPlansLoading) return <div role="status" className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary-600 dark:text-primary-400" /></div>;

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
            <OrderHistory orders={orders} isLoading={isOrdersLoading} scheduledCode={mine?.scheduled?.order_code} />
            <BillingLedger transactions={txRes?.data || []} isLoading={isTxLoading} showUser={target === 'hr'} />
            {dialogs}
            {cancelling && next && <RefundRequestDialog order={next} scheduled onClose={() => setCancelling(false)} />}
        </div>
    );
}
