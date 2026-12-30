import apiClient from '@/lib/api-client';
import type { DoNotContactLabel } from '@/features/workspace/workspace.service';
import { PoolCandidate } from '@/types';

/** Một ứng viên tìm được khi Săn ứng viên (không có email/SĐT). */
export interface DiscoveredCandidate {
    applicant_user_id: string;
    full_name: string;
    /** Gói ứng viên Pro/VIP (has_pro_badge). */
    has_pro_badge?: boolean;
    headline: string;
    location: string | null;
    expected_salary_min: number | null;
    expected_salary_max: number | null;
    years_of_experience: number | null;
    education_level: string | null;
    total_score: number;
    match_tier: string | null;
    matched_skills: string[];
    missing_skills: string[];
    already_applied: boolean;
    is_saved: boolean;
    invited: boolean;
    /** The candidate's answer to the invitation to this job. */
    invitation_response?: 'contact_allowed' | 'declined' | null;
    do_not_contact?: DoNotContactLabel | null;
}

export interface DiscoveryResult {
    cached: boolean;
    charged?: number;
    generated_at?: string;
    total_scanned?: number;
    results: DiscoveredCandidate[] | null;
}

/** Ứng viên săn được (đã lưu). Email/SĐT chỉ có khi ứng viên đã nộp đơn vào công ty hoặc đồng ý cho liên hệ. */
export interface HuntedCandidate {
    id: string;
    applicant_user_id: string;
    full_name: string;
    has_pro_badge?: boolean;
    headline?: string | null;
    expected_salary_min?: number | null;
    expected_salary_max?: number | null;
    is_searchable: boolean;
    has_applied: boolean;
    email: string | null;
    phone: string | null;
    notes?: string | null;
    /** The candidate agreed to be contacted: e-mail and phone are filled in. */
    contact_allowed?: boolean;
    shared_cv?: { name?: string; file_url?: string } | null;
    /** Score and skills of the scan that found them. */
    match?: { job_id: string; job_title?: string; total_score: number; matched_skills: string[]; missing_skills: string[] } | null;
    invitations: { job_id: string; job_title?: string; invited_at: string; message?: string | null; response?: { status: 'contact_allowed' | 'declined'; at: string } | null }[];
    created_at?: string;
    do_not_contact?: DoNotContactLabel | null;
}

export interface UploadCvResult {
    message: string;
    cv_id: string;
    is_existing: boolean;
    /** Set when the person already has another CV in the pool: the new file waits for an answer. */
    pending_cv_id?: string;
    existing?: { full_name?: string | null; filename?: string | null; created_at?: string | null };
}

export const candidateService = {
    /**
     * Kho hồ sơ: mỗi dòng là một người, từ CV do HR tải lên và/hoặc đơn ứng tuyển vào job của công ty
     */
    async getCandidatePool(): Promise<PoolCandidate[]> {
        const response = await apiClient.get<PoolCandidate[]>('/cv/pool');
        return response.data;
    },

    /**
     * Gắn nhãn và ghi chú cho một người trong kho (thay cho nút "Lưu hồ sơ" cũ)
     */
    async setPoolLabels(poolKey: string, tags: string[], note: string | null): Promise<{ status: string, tags: string[] }> {
        const response = await apiClient.put('/cv/pool/labels', { pool_key: poolKey, tags, note });
        return response.data;
    },

    /**
     * Tải lên một hoặc nhiều CV mới vào kho
     */
    async uploadCV(formData: FormData): Promise<UploadCvResult> {
        const response = await apiClient.post('/cv/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    /**
     * Trả lời "Thay bằng bản mới?" sau khi tải lên CV của người đã có trong kho
     */
    async answerNewVersion(pendingCvId: string, replace: boolean): Promise<{ message: string, cv_id: string }> {
        const response = await apiClient.post('/cv/pool/new-version', { pending_cv_id: pendingCvId, replace });
        return response.data;
    },

    /**
     * Xóa vĩnh viễn một CV khỏi hệ thống
     */
    async deleteCV(cvId: string): Promise<{ status: string, message: string }> {
        const response = await apiClient.delete(`/cv/${cvId}`);
        return response.data;
    },

    /**
     * Xóa vĩnh viễn nhiều CV (tối đa 100). CV không được phép xóa sẽ bị bỏ qua kèm lý do.
     */
    async bulkDeleteCVs(cvIds: string[]): Promise<{ status: string, message: string, deleted_ids: string[], skipped: { cv_id: string, reason: string }[] }> {
        const response = await apiClient.post('/cv/bulk-delete', { cv_ids: cvIds });
        return response.data;
    },

    /**
     * Đưa một CV từ kho vào một chiến dịch (Map to Job) và chấm điểm AI
     */
    async mapCvToJob(cvId: string, jobId: string): Promise<{ message: string, application_id: string }> {
        const response = await apiClient.post(`/cv/${cvId}/map`, { job_id: jobId });
        return response.data;
    },

    /**
     * Đưa nhiều CV vào một chiến dịch (Map Batch)
     */
    async mapMultipleCvsToJob(cvIds: string[], jobId: string): Promise<{ message: string, successful_maps: number, errors: string[] }> {
        const response = await apiClient.post(`/cv/map-batch`, { cv_ids: cvIds, job_id: jobId });
        return response.data;
    },

    /** Kết quả Săn ứng viên lần trước của job (không trừ credit), hoặc results = null */
    async getLastDiscovery(jobId: string): Promise<DiscoveryResult> {
        const response = await apiClient.get(`/cv/talent-pool/discover/${jobId}`);
        return response.data;
    },

    /** Chạy Săn ứng viên cho job: trừ credit nếu không có kết quả còn hạn, hoặc khi refresh */
    async discoverTalents(jobId: string, refresh: boolean = false): Promise<DiscoveryResult> {
        const response = await apiClient.post('/cv/talent-pool/discover', { job_id: jobId, refresh });
        return response.data;
    },

    async getHuntedCandidates(): Promise<HuntedCandidate[]> {
        const response = await apiClient.get('/cv/talent-pool/bookmarked');
        return response.data;
    },

    /** jobId: keeps the score and skills found for that job with the saved candidate */
    async saveHuntedCandidate(applicantUserId: string, jobId?: string): Promise<void> {
        await apiClient.post('/cv/talent-pool/bookmark', { applicant_user_id: applicantUserId, job_id: jobId });
    },

    async removeHuntedCandidate(applicantUserId: string): Promise<void> {
        await apiClient.delete(`/cv/talent-pool/bookmark/${applicantUserId}`);
    },

    /** Mời ứng tuyển: thông báo + email kèm link tới job */
    async inviteCandidate(applicantUserId: string, jobId: string, message?: string, contactAnyway = false): Promise<{ status: string, message: string }> {
        const response = await apiClient.post('/cv/talent-pool/invite', { applicant_user_id: applicantUserId, job_id: jobId, message, contact_anyway: contactAnyway });
        return response.data;
    }
};
