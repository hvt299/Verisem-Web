import apiClient from '@/lib/api-client';

/** "extra": money received above the price; "plan": the price, and the plan ends. */
export type RefundScope = 'extra' | 'plan';
export interface BankAccount { bank: string; number: string; holder: string }
export interface Refundable { extra: number; plan: number; full: boolean }
export interface RefundRequest {
    status: 'pending' | 'done' | 'declined';
    scope: RefundScope;
    reason: string;
    amount: number;
    at: string;
    note?: string;
    bank?: BankAccount;
}

export const refundService = {
    request: async (code: string, body: { scope: RefundScope; reason: string; bank: BankAccount }): Promise<{ message: string }> =>
        (await apiClient.post(`/subscriptions/orders/${code}/refund-request`, body)).data,
    refund: async (code: string, body: { scope: RefundScope; amount: number; note: string }): Promise<{ message: string }> =>
        (await apiClient.post(`/admin/orders/${code}/refund`, body)).data,
    decline: async (code: string, note: string): Promise<{ message: string }> =>
        (await apiClient.post(`/admin/orders/${code}/refund-decline`, { note })).data,
};
