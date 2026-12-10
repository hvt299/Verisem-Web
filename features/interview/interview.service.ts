import apiClient from '@/lib/api-client';

export type InterviewRoundStatus = 'scheduled' | 'completed' | 'cancelled' | 'no_show';

/** One interview round (collection `interviews`, P3 group 3). */
export interface InterviewRound {
    id: string;
    application_id: string;
    job_id: string;
    round_name: string;
    scheduled_time: string;
    duration_minutes: number;
    location?: string | null;
    meeting_url?: string | null;
    message?: string | null;
    interviewers: string[];
    interviewer_names?: string[];
    status: InterviewRoundStatus;
    cancel_reason?: string | null;
    candidate_name?: string;
    job_title?: string | null;
    application_status?: string;
}

export interface InterviewScheduleInput {
    round_name?: string;
    scheduled_time: string;
    duration_minutes?: number;
    location?: string;
    meeting_link?: string;
    message?: string;
    interviewers?: string[];
}

export interface InterviewUpdateInput extends Partial<InterviewScheduleInput> {
    status?: InterviewRoundStatus;
    cancel_reason?: string;
    send_email?: boolean;
}

export const interviewService = {
    list: async (params: { from?: string; to?: string; interviewer?: string; job_id?: string; status?: InterviewRoundStatus } = {}): Promise<InterviewRound[]> => {
        const res = await apiClient.get('/interviews/', { params });
        return res.data?.data || [];
    },
    byApplication: async (applicationId: string): Promise<InterviewRound[]> => {
        const res = await apiClient.get(`/interviews/application/${applicationId}`);
        return res.data?.data || [];
    },
    addRound: async (applicationId: string, schedule: InterviewScheduleInput, sendEmail: boolean) => {
        const res = await apiClient.post('/interviews/', { application_id: applicationId, ...schedule, send_email: sendEmail });
        return res.data;
    },
    update: async (interviewId: string, data: InterviewUpdateInput) => {
        const res = await apiClient.patch(`/interviews/${interviewId}`, data);
        return res.data;
    },
};

export const ROUND_STATUS_LABELS: Record<InterviewRoundStatus, string> = {
    scheduled: 'Đã lên lịch',
    completed: 'Đã phỏng vấn',
    cancelled: 'Đã hủy',
    no_show: 'Vắng mặt',
};

/** 'YYYY-MM-DDTHH:mm' (input datetime-local, giờ của trình duyệt) -> ISO UTC. */
export const localInputToIso = (value: string) => new Date(value).toISOString();

/** ISO -> 'YYYY-MM-DDTHH:mm' cho input datetime-local. */
export const isoToLocalInput = (iso: string) => {
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const formatRoundTime = (iso: string) =>
    new Date(iso).toLocaleString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
