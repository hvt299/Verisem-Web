import apiClient from '@/lib/api-client';

export const TEMPLATE_KINDS = ['message', 'invite', 'interview', 'offered', 'rejected'] as const;
export type TemplateKind = typeof TEMPLATE_KINDS[number];

export interface MessageTemplate {
    id: string;
    name: string;
    kind: TemplateKind;
    body: string;
    can_change: boolean;
}

export interface Workspace {
    company_name: string;
    /** A member's offer waits for the Owner. */
    offer_approval: boolean;
    /** A member's new job waits for the Owner. */
    job_approval: boolean;
    message_templates: MessageTemplate[];
}

export interface WaitingInvitation {
    id: string;
    email: string;
    sent_at: string;
    expires_at: string;
    expired: boolean;
    times_sent: number;
}

/** "Do not contact again": a label of the whole company on one person. */
export interface DoNotContactLabel {
    id: string;
    reason: string;
    at: string;
    by: string;
    can_remove: boolean;
}

const BASE = '/companies/workspace';

/** Tools shared by the HR of one company. */
export const workspaceService = {
    get: async (): Promise<Workspace> => (await apiClient.get(BASE)).data.data,
    setOfferApproval: async (enabled: boolean): Promise<{ message: string }> => (await apiClient.put(`${BASE}/offer-approval`, { enabled })).data,
    setJobApproval: async (enabled: boolean): Promise<{ message: string }> => (await apiClient.put(`${BASE}/job-approval`, { enabled })).data,
    keepJobs: async (job_ids: string[]): Promise<{ message: string }> => (await apiClient.put(`${BASE}/kept-jobs`, { job_ids })).data,
    closeCompany: async (): Promise<{ message: string; closes_at: string }> => (await apiClient.post(`${BASE}/closure`)).data,
    keepCompany: async (): Promise<{ message: string }> => (await apiClient.delete(`${BASE}/closure`)).data,
    saveTemplate: async (body: { name: string; kind: TemplateKind; body: string }, id?: string): Promise<{ message: string }> =>
        (await (id ? apiClient.put(`${BASE}/templates/${id}`, body) : apiClient.post(`${BASE}/templates`, body))).data,
    deleteTemplate: async (id: string): Promise<{ message: string }> => (await apiClient.delete(`${BASE}/templates/${id}`)).data,
    invitations: async (): Promise<WaitingInvitation[]> => (await apiClient.get(`${BASE}/invitations`)).data.data,
    resendInvitation: async (id: string): Promise<{ message: string }> => (await apiClient.post(`${BASE}/invitations/${id}/resend`)).data,
    revokeInvitation: async (id: string): Promise<{ message: string }> => (await apiClient.delete(`${BASE}/invitations/${id}`)).data,
    addDoNotContact: async (person: { pool_key: string } | { applicant_user_id: string }, reason: string): Promise<{ message: string }> =>
        (await apiClient.post('/cv/pool/do-not-contact', { ...person, reason })).data,
    removeDoNotContact: async (id: string): Promise<{ message: string }> => (await apiClient.delete(`/cv/pool/do-not-contact/${id}`)).data,
};
