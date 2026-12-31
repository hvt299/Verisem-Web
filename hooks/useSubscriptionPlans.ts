import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { subscriptionService } from '@/features/subscription/subscription.service';
import { useSubscription } from '@/hooks/useSubscription';

/** The public plans. A plan made for this company, or no longer sold, is added while it is running: the
 *  pages look up the limits of the current plan here. It has no cycle, so the plan pickers leave it out. */
export const useSubscriptionPlans = (target: 'hr' | 'applicant') => {
    const query = useQuery({
        queryKey: ['subscription-plans', target],
        queryFn: () => subscriptionService.getPlans(target),
        staleTime: 10 * 60 * 1000,
    });
    const { data: mine } = useSubscription();
    const data = useMemo(() => {
        const plan = mine?.data, plans = query.data?.data;
        if (!plans || !plan || (plan.entity_type === 'company') !== (target === 'hr') || plans.some((p: any) => p.plan_code === plan.current_plan_code)) return query.data;
        return { ...query.data, data: [...plans, { plan_code: plan.current_plan_code, name: plan.current_plan, tier_level: plan.tier_level, features: plan.features }] };
    }, [query.data, mine, target]);
    return { ...query, data };
};
