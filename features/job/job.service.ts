import apiClient from '@/lib/api-client';
import { fetchAll } from '@/lib/fetch-all';
import { Job, JobPayload } from '@/types';

/** featured: open jobs, then hot ones, then the newest. deadline_soon: only open jobs that still have time. */
export type PublicJobsSort = 'featured' | 'deadline_soon' | 'newest' | 'oldest' | 'salary_high' | 'salary_low';

export interface PublicJobsQuery {
    page?: number;
    page_size?: number;
    q?: string;
    status?: 'open' | 'closed' | 'expired';
    industry?: string;
    job_level?: string;
    work_mode?: string;
    employment_type?: string;
    company_id?: string;
    company?: string;
    provinces?: string;
    districts?: string;
    wards?: string;
    foreign?: string;
    is_hot?: boolean;
    /** 'negotiable' or 'min-max' in VND; '50000000-' has no upper bound. */
    salary?: string;
    /** 'none', 'intern', 'fresher' or 'min-max' years. */
    experience?: string;
    skills?: string;
    /** Open jobs whose deadline is at most this many days away. */
    deadline_within?: number;
    /** Job id: jobs of the same company or industry, without that job. */
    related_to?: string;
    sort?: PublicJobsSort;
}

export interface PublicJobsPage {
    items: Job[];
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
}

export interface ClosingSummary {
    headcount: number | null;
    hired: number;
    /** Applications still "new" or "reviewing". */
    waiting_ids: string[];
    /** Applicants at the interview or offer stage: answered one by one. */
    in_progress: number;
}

export interface ActiveJobQuota {
    active_jobs: number;
    max_active_jobs: number;
    /** The plan has ended and more jobs are open than the current one allows. */
    grace?: { ends_at: string; limit: number; keep: string[] } | null;
}

export const jobService = {
    async assignJob(jobId: string, hrUserIds: string[]): Promise<{ status: string; message: string }> {
        const response = await apiClient.put(`/jobs/${jobId}/assign`, { hr_user_ids: hrUserIds });
        return response.data;
    },

    /**
     * Số chiến dịch đang mở của cả công ty và giới hạn của gói (HR Member chỉ thấy job được giao
     * nên không đếm được từ danh sách)
     */
    async getActiveJobQuota(): Promise<ActiveJobQuota> {
        const response = await apiClient.get('/jobs/quota/active');
        return response.data;
    },

    /**
     * Lấy danh sách chiến dịch: Owner thấy cả công ty, Member chỉ thấy job được giao
     */
    async getJobs(): Promise<Job[]> {
        return fetchAll<Job>('/jobs');
    },

    /**
     * Lấy chi tiết một chiến dịch tuyển dụng theo ID
     */
    async getJobById(jobId: string): Promise<Job> {
        const response = await apiClient.get<Job>(`/jobs/${jobId}`);
        return response.data;
    },

    /**
     * Tạo mới một chiến dịch tuyển dụng
     */
    async createJob(payload: JobPayload): Promise<{ message: string; job_id: string; pending_approval?: boolean }> {
        const response = await apiClient.post('/jobs/', payload);
        return response.data;
    },

    /**
     * Cập nhật thông tin chiến dịch tuyển dụng
     */
    /** `editRequestId`: the waiting edit the form was filled with; saving replaces or settles it. */
    async updateJob(jobId: string, payload: JobPayload, editRequestId?: string): Promise<{ status: string; message: string; pending_approval?: boolean }> {
        const response = await apiClient.put(`/jobs/${jobId}`, payload, { params: { edit_request_id: editRequestId } });
        return response.data;
    },

    /** What the "close this job" dialog shows: hired, headcount, and who is still without an answer. */
    async getClosingSummary(jobId: string): Promise<ClosingSummary> {
        const response = await apiClient.get(`/jobs/${jobId}/closing`);
        return response.data.data;
    },

    /**
     * Đóng tin (ngừng nhận hồ sơ, giữ nguyên ứng viên) hoặc mở lại tin
     */
    async setJobStatus(jobId: string, status: 'open' | 'closed'): Promise<{ status: string; job_status: 'open' | 'closed' | 'draft'; message: string }> {
        const response = await apiClient.patch(`/jobs/${jobId}/status`, { status });
        return response.data;
    },

    /** The Owner sends a member's draft back to be corrected. */
    async returnJob(jobId: string, reason: string): Promise<{ message: string }> {
        return (await apiClient.post(`/jobs/${jobId}/return`, { reason })).data;
    },

    /** Owner only: apply a member's edit of a posted job, or return it with a reason. */
    async decideEdit(jobId: string, requestId: string, approve: boolean, reason?: string): Promise<{ message: string }> {
        return (await apiClient.post(`/jobs/${jobId}/edit-approval`, { request_id: requestId, approve, reason })).data;
    },

    async dropEdit(jobId: string, requestId: string): Promise<{ message: string }> {
        return (await apiClient.delete(`/jobs/${jobId}/edit-request/${requestId}`)).data;
    },

    /**
     * Xóa chiến dịch tuyển dụng (chỉ tin chưa có hồ sơ; tin đã có hồ sơ trả về 409)
     */
    async deleteJob(jobId: string): Promise<{ status: string; message: string }> {
        const response = await apiClient.delete(`/jobs/${jobId}`);
        return response.data;
    },

    /**
     * Lấy danh sách Bảng xếp hạng ứng viên (Ranking/Leaderboard) của Job.
     * The server returns at most 200 candidates a page: the next pages are loaded until all are here.
     */
    async getJobRanking(jobId: string): Promise<{
        job_info: Job;
        company_info: any;
        total_candidates: number;
        leaderboard: any[];
    }> {
        const PAGE = 200;
        const { data } = await apiClient.get(`/jobs/${jobId}/ranking`, { params: { skip: 0, limit: PAGE } });
        const byId = new Map<string, any>(data.leaderboard.map((c: any) => [c.id, c]));
        for (let skip = PAGE; skip < data.total_candidates; skip += PAGE) {
            const next = await apiClient.get(`/jobs/${jobId}/ranking`, { params: { skip, limit: PAGE } });
            next.data.leaderboard.forEach((c: any) => byId.set(c.id, c));
        }
        return { ...data, leaderboard: [...byId.values()] };
    },

    /**
     * [PUBLIC] One page of public jobs. Filtering, sorting and paging run on the server
     * (P3-1d); list-type filters are comma-separated, as in the /jobs page URL.
     */
    async getPublicJobs(params: PublicJobsQuery = {}): Promise<PublicJobsPage> {
        const clean = Object.fromEntries(
            Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
        );
        const response = await apiClient.get<PublicJobsPage>('/jobs/public/list', { params: clean });
        return response.data;
    },

    /**
     * [PUBLIC] Lấy chi tiết một việc làm cho Khách vãng lai
     */
    async getPublicJobById(jobId: string): Promise<Job> {
        const response = await apiClient.get<Job>(`/jobs/public/${jobId}`);
        return response.data;
    },
};