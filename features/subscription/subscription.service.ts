import apiClient from '@/lib/api-client';

/** What a plan costs today and when it runs. */
export interface PlanQuote {
    plan_code: string;
    plan_name: string;
    kind: 'new' | 'renew' | 'upgrade' | 'scheduled' | 'topup';
    price: number;
    /** Taken off for the days left of the current plan. */
    credit: number;
    /** Full value of the days left; what is above the price becomes `extra_days`. */
    unused: number;
    payable: number;
    extra_days: number;
    starts_at: string;
    ends_at: string | null;
    days_left: number | null;
    current_plan: string | null;
    current_period_end: string | null;
    next_plan: string | null;
}

export interface QuoteNeeds { jobs: number; cvs: number; credits: number; cycle_days: number; note: string }
/** A company asking for a plan of its own, and the answer. */
export interface QuoteRequest {
    id: string;
    status: 'new' | 'offered' | 'accepted' | 'declined' | 'expired';
    needs: QuoteNeeds;
    created_at: string;
    note?: string | null;
    offer: { plan_code: string; name: string; current_price: number; billing_cycle_days: number; features: Record<string, number>; valid_until: string } | null;
    /** Admin list only. */
    company_name?: string;
    current_plan?: string;
}

export const subscriptionService = {
    getMyPlan: async () => {
        const response = await apiClient.get('/subscriptions/my-plan');
        return response.data;
    },

    getPlans: async (target: 'hr' | 'applicant') => {
        const response = await apiClient.get(`/subscriptions/plans?target=${target}`);
        return response.data;
    },

    getTransactions: async () => {
        const response = await apiClient.get('/subscriptions/transactions');
        return response.data;
    },

    getQuote: async (planCode: string): Promise<{ data: PlanQuote }> =>
        (await apiClient.get(`/subscriptions/quote/${planCode}`)).data,

    /** expected: the amount the buyer saw. The server refuses when it is no longer right. */
    createCheckoutSession: async (planCode: string, expected: number) => {
        const response = await apiClient.post(`/subscriptions/checkout/${planCode}`, null, { params: { expected } });
        return response.data;
    },

    getQuoteRequests: async (): Promise<{ data: QuoteRequest[] }> =>
        (await apiClient.get('/subscriptions/quote-requests')).data,

    requestQuote: async (needs: QuoteNeeds): Promise<{ message: string }> =>
        (await apiClient.post('/subscriptions/quote-requests', needs)).data,

    getOrder: async (orderCode: string) => {
        const response = await apiClient.get(`/subscriptions/orders/${orderCode}`);
        return response.data;
    },

    getOrders: async () => {
        const response = await apiClient.get('/subscriptions/orders');
        return response.data;
    },

    // Chỉ hoạt động khi Backend bật ENABLE_PAYMENT_SIMULATION=true
    simulatePayment: async (orderCode: string) => {
        const response = await apiClient.post(`/subscriptions/dev/simulate-payment/${orderCode}`);
        return response.data;
    },

    adminQuotes: async (): Promise<{ data: QuoteRequest[] }> =>
        (await apiClient.get('/admin/plan-quotes')).data,
    adminOffer: async (id: string, body: QuoteNeeds & { name: string; price: number; valid_until: string }): Promise<{ message: string }> =>
        (await apiClient.post(`/admin/plan-quotes/${id}/offer`, body)).data,
    adminDeclineQuote: async (id: string, note: string): Promise<{ message: string }> =>
        (await apiClient.post(`/admin/plan-quotes/${id}/decline`, { note })).data,
};
