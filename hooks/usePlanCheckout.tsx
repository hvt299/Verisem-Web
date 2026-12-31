'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { subscriptionService, type PlanQuote } from '@/features/subscription/subscription.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { UserRole } from '@/types';
import CheckoutModal from '@/components/billing/CheckoutModal';
import PlanChangeDialog from '@/components/billing/PlanChangeDialog';

/** Buying a plan, shared by /pricing and the two billing pages. When a plan is already running the buyer
 *  first sees the price, the amount taken off and the dates. Render `dialogs` once in the page. */
export function usePlanCheckout() {
    const { t } = useTranslation();
    const isMember = useAuthStore(s => s.user?.role) === UserRole.HR_MEMBER;
    const queryClient = useQueryClient();
    const [checkoutData, setCheckoutData] = useState<any>(null);
    const [processingPlanCode, setProcessingPlanCode] = useState<string | null>(null);
    const [review, setReview] = useState<{ quote: PlanQuote; changed: boolean } | null>(null);

    const refresh = () => {
        for (const key of ['my-subscription', 'orders', 'transactions', 'plan-quotes']) queryClient.invalidateQueries({ queryKey: [key] });
    };

    const run = async (planCode: string, work: () => Promise<void>) => {
        setProcessingPlanCode(planCode);
        try {
            await work();
        } catch (error: any) {
            const detail = error.response?.data?.detail;
            if (detail?.code === 'PLAN_QUOTE_CHANGED') return setReview({ quote: detail.quote, changed: true });
            setReview(null);
            toast.error(typeof detail === 'string' ? detail : detail?.message || t('billing.applicant.checkout_error'));
        } finally {
            setProcessingPlanCode(null);
        }
    };

    const checkout = async (quote: PlanQuote) => {
        const { data } = await subscriptionService.createCheckoutSession(quote.plan_code, quote.payable);
        setReview(null);
        if (data.paid) {  // the unused days covered the price
            toast.success(t('billing.change.switched', { plan: quote.plan_name }));
            return refresh();
        }
        setCheckoutData(data);
    };

    const subscribe = (plan: { plan_code: string; current_price?: number }) => {
        // Mua gói tiêu tiền của công ty nên chỉ HR Owner được làm (kể cả khi Owner đang ở chế độ Member).
        if (isMember) return void toast.error(t('billing.change.member_cannot_buy'));
        if (!plan.current_price) return void toast(t('billing.applicant.free_already_active'));
        return run(plan.plan_code, async () => {
            const { data: quote } = await subscriptionService.getQuote(plan.plan_code);
            if (quote.kind === 'new' || quote.kind === 'topup') return checkout(quote);
            setReview({ quote, changed: false });
        });
    };

    const dialogs = (
        <>
            {review && (
                <PlanChangeDialog
                    quote={review.quote}
                    changed={review.changed}
                    busy={processingPlanCode !== null}
                    onClose={() => setReview(null)}
                    onAccept={() => run(review.quote.plan_code, () => checkout(review.quote))}
                />
            )}
            <CheckoutModal
                isOpen={checkoutData !== null}
                onClose={() => setCheckoutData(null)}
                checkoutData={checkoutData}
                onSuccess={() => { setCheckoutData(null); refresh(); }}
            />
        </>
    );

    return { subscribe, processingPlanCode, dialogs };
}
