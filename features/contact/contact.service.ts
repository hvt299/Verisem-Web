import apiClient from '@/lib/api-client';

export interface ThreadMessage {
    id: string;
    from: 'hr' | 'applicant';
    mine: boolean;
    text: string;
    at: string;
    sender_name: string | null;
}

export interface Offer {
    offered_salary: number;
    currency: string;
    start_date?: string | null;
    note?: string | null;
    respond_by?: string | null;
    sent_at?: string;
    response?: 'accepted' | 'declined' | null;
    response_note?: string | null;
}

export type OfferInput = Pick<Offer, 'offered_salary' | 'currency' | 'start_date' | 'note' | 'respond_by'>;

/** H5: an offer a member prepared; the candidate sees nothing until the Owner approves. */
export interface OfferRequest {
    status: 'pending' | 'returned' | 'sending';
    offer: OfferInput;
    send_email?: boolean;
    requested_by?: string;
    requested_by_user_id?: string;
    reason?: string | null;
}

/** H9: what happened after "hired". Dates are ISO strings. */
export interface Onboarding {
    result: 'started' | 'no_show' | null;
    start_date?: string | null;
    probation_end?: string | null;
    probation_result?: 'passed' | 'failed' | 'extended' | null;
    documents?: { name: string; done: boolean }[];
    note?: string | null;
}

/** "Mong muốn tìm việc": narrows the suggested jobs and the weekly e-mail. */
export interface JobPreferences {
    remote_flexibility: 'any' | 'remote_only' | 'hybrid' | 'onsite_only';
    preferred_industries: string[];
    strictly_avoided_keywords: string[];
}

export interface CandidateResponse {
    status: 'confirmed' | 'reschedule_requested' | 'declined';
    note?: string | null;
    at: string;
}

export interface Invitation {
    job_id: string;
    job_title: string | null;
    job_status: string | null;
    deadline?: string | null;
    company_id: string;
    company_name: string;
    company_logo?: string | null;
    message?: string | null;
    invited_at: string;
    response: 'contact_allowed' | 'declined' | null;
    shared_cv: boolean;
    has_applied: boolean;
}

export interface StatusHistory {
    applied_at?: string;
    viewed_at?: string | null;
    rejection_reason?: string | null;
    history: { from_status: string; to_status: string; at: string; by: string; reason: string | null }[];
}

export interface Scorecard {
    id: string;
    interviewer_name: string;
    is_mine: boolean;
    overall_rating: number;
    strengths?: string | null;
    concerns?: string | null;
    recommendation: string;
}

export interface ScorecardList {
    can_submit: boolean;
    block_reason: string | null;
    expected: number;
    submitted: number;
    hidden_until_submitted: boolean;
    mine: Scorecard | null;
    data: Scorecard[];
}

/** Message threads: HR uses /cv/applications, the applicant /apply/applications. */
const threadUrl = (side: 'hr' | 'applicant', id: string) =>
    `${side === 'hr' ? '/cv' : '/apply'}/applications/${id}/messages`;

export const contactService = {
    messages: async (side: 'hr' | 'applicant', id: string): Promise<{ can_write: boolean; data: ThreadMessage[] }> =>
        (await apiClient.get(threadUrl(side, id))).data,
    sendMessage: async (side: 'hr' | 'applicant', id: string, text: string) => (await apiClient.post(threadUrl(side, id), { text })).data,

    // HR
    history: async (id: string): Promise<StatusHistory> => (await apiClient.get(`/cv/applications/${id}/history`)).data.data,
    sendOffer: async (id: string, offer: OfferInput, sendEmail: boolean): Promise<{ message: string; pending_approval?: boolean }> =>
        (await apiClient.post(`/cv/applications/${id}/offer`, offer, { params: { send_email: sendEmail } })).data,
    decideOffer: async (id: string, approve: boolean, reason?: string): Promise<{ message: string }> =>
        (await apiClient.post(`/cv/applications/${id}/offer-approval`, { approve, reason })).data,
    setOnboarding: async (id: string, value: Onboarding): Promise<{ message: string }> =>
        (await apiClient.post(`/cv/applications/${id}/onboarding`, value)).data,
    bulkStatus: async (body: { application_ids: string[]; status: 'reviewing' | 'rejected'; rejection_reason?: string; candidate_message?: string; send_email?: boolean }):
        Promise<{ message: string; updated_ids: string[]; skipped: { id: string; name: string | null; reason: string }[] }> =>
        (await apiClient.post('/cv/applications/bulk-status', body)).data,
    scorecards: async (roundId: string): Promise<ScorecardList> => (await apiClient.get(`/interviews/${roundId}/feedback`)).data,
    sendScorecard: async (roundId: string, body: { overall_rating: number; strengths?: string; concerns?: string; recommendation: string }) =>
        (await apiClient.post(`/interviews/${roundId}/feedback`, body)).data,

    // Applicant
    jobPreferences: async (): Promise<JobPreferences | null> => (await apiClient.get('/apply/matching-preferences')).data.data,
    saveJobPreferences: async (body: JobPreferences): Promise<{ message: string }> => (await apiClient.post('/apply/matching-preferences', body)).data,
    nudge: async (id: string) => (await apiClient.post(`/apply/applications/${id}/nudge`)).data,
    answerOffer: async (id: string, accept: boolean, note?: string) =>
        (await apiClient.post(`/apply/applications/${id}/offer-response`, { accept, note })).data,
    answerInterview: async (roundId: string, status: CandidateResponse['status'], note?: string) =>
        (await apiClient.post(`/apply/interviews/${roundId}/respond`, { status, note })).data,
    invitations: async (): Promise<Invitation[]> => (await apiClient.get('/apply/invitations')).data.data || [],
    answerInvitation: async (jobId: string, action: 'allow_contact' | 'decline', shareCv = false) =>
        (await apiClient.post(`/apply/invitations/${jobId}/respond`, { action, share_cv: shareCv })).data,
    setPrimaryCv: async (cvId: string) => (await apiClient.put(`/apply/library/${cvId}/primary`)).data,
    replyToWarning: async (cvId: string, text: string) => (await apiClient.put(`/apply/library/${cvId}/warning-reply`, { text })).data,
};
