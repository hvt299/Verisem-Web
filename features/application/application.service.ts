import apiClient from '@/lib/api-client';
import { fetchAll } from '@/lib/fetch-all';
import { CV, Application, Notification, AiMentorReview } from '@/types';

export interface SelfScoreQuota { limit: number; used: number; remaining: number }
export interface SelfScoreResult {
    ai_score: any;
    /** Findings of the file check: they are kept on the CV, not in the score (COR-13). */
    fraud_analysis: any;
    /** The CV or the job has no vector yet: the semantic score comes from keywords only. */
    semantic_partial?: boolean;
    quota?: SelfScoreQuota;
}

export const applicationService = {
    async getSavedJobs(): Promise<any[]> {
        const response = await apiClient.get<any[]>('/apply/saved-jobs/list');
        return response.data;
    },

    async saveJob(jobId: string): Promise<any> {
        const response = await apiClient.post(`/apply/saved-jobs/${jobId}`);
        return response.data;
    },

    async unsaveJob(jobId: string): Promise<any> {
        const response = await apiClient.delete(`/apply/saved-jobs/${jobId}`);
        return response.data;
    },

    async saveCompany(companyId: string): Promise<any> {
        const response = await apiClient.post(`/apply/saved-companies/${companyId}`);
        return response.data;
    },

    async unsaveCompany(companyId: string): Promise<any> {
        const response = await apiClient.delete(`/apply/saved-companies/${companyId}`);
        return response.data;
    },

    /**
     * Lấy danh sách CV cá nhân trong thư viện của ứng viên
     */
    async getMyCvLibrary(): Promise<CV[]> {
        const response = await apiClient.get<CV[]>('/apply/library');
        return response.data;
    },

    /**
     * Chấm điểm thử CV với một Job (Self-score).
     */
    async selfScore(jobId: string, cvId: string): Promise<SelfScoreResult> {
        const response = await apiClient.post('/apply/self-score', {
            job_id: jobId,
            cv_document_id: cvId
        });
        return response.data;
    },

    /** Self-scores of today (Vietnam time). */
    async getSelfScoreQuota(): Promise<SelfScoreQuota> {
        return (await apiClient.get<SelfScoreQuota>('/apply/self-score/quota')).data;
    },

    /**
     * AI Mentor: gợi ý viết lại các câu trong CV theo JD (trừ credit, có cache theo CV + Job)
     */
    async aiMentor(jobId: string, cvId: string): Promise<{ cached: boolean; credits_charged: number; data: AiMentorReview }> {
        const response = await apiClient.post('/apply/ai-mentor', { job_id: jobId, cv_document_id: cvId });
        return response.data;
    },

    /**
     * Nộp hồ sơ ứng tuyển chính thức
     */
    async applyForJob(jobId: string, payload: { cv_document_id: string, cover_letter_id?: string, answers?: { question: string; answer: string }[], keep_profile?: boolean }): Promise<{ message: string }> {
        const response = await apiClient.post(`/apply/jobs/${jobId}`, payload);
        return response.data;
    },

    /** Whether the company may keep an unsuccessful application for 12 months (30 days otherwise). */
    async setRetention(id: string, keep: boolean): Promise<{ message: string; anonymize_at?: string | null }> {
        return (await apiClient.put(`/apply/applications/${id}/retention`, { keep })).data;
    },

    /**
     * Lấy lịch sử nộp hồ sơ của cá nhân
     */
    async getMyApplications(): Promise<Application[]> {
        return fetchAll<Application>('/apply/my-applications');
    },

    /**
     * Lấy danh sách thông báo của cá nhân
     */
    async getMyNotifications(): Promise<Notification[]> {
        const response = await apiClient.get<Notification[]>('/apply/notifications');
        return response.data;
    },

    /**
     * Đánh dấu một thông báo đã đọc
     */
    async markNotificationAsRead(notificationId: string): Promise<void> {
        await apiClient.patch(`/apply/notifications/${notificationId}/read`);
    },

    /**
     * Đánh dấu tất cả thông báo là đã đọc
     */
    async markAllNotificationsAsRead(): Promise<void> {
        await apiClient.patch('/apply/notifications/read-all');
    },

    /**
     * Xóa một thông báo
     */
    async deleteNotification(notificationId: string): Promise<void> {
        await apiClient.delete(`/apply/notifications/${notificationId}`);
    },

    /**
     * Tải lên CV mới vào thư viện cá nhân
     */
    async uploadMyCV(formData: FormData): Promise<void> {
        await apiClient.post('/apply/library/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },

    /**
     * Thêm CV từ URL
     */
    async addMyCVViaUrl(payload: { url: string, display_name: string }): Promise<void> {
        await apiClient.post('/apply/library/url', payload);
    },

    /**
     * Xóa một CV khỏi thư viện cá nhân
     */
    async deleteMyCV(cvId: string): Promise<void> {
        await apiClient.delete(`/apply/library/${cvId}`);
    },

    /**
     * Lấy danh sách Thư giới thiệu
     */
    async getMyCoverLetters(): Promise<any[]> {
        const response = await apiClient.get<any[]>('/apply/cover-letters');
        return response.data;
    },

    /**
     * Tải lên Thư giới thiệu (Cover Letter)
     */
    async uploadCoverLetter(formData: FormData): Promise<void> {
        await apiClient.post('/apply/cover-letters/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },

    /**
     * Thêm Thư giới thiệu từ URL
     */
    async addCoverLetterViaUrl(payload: { url: string, display_name: string }): Promise<void> {
        await apiClient.post('/apply/cover-letters/url', payload);
    },

    /**
     * Xóa Thư giới thiệu
     */
    async deleteCoverLetter(clId: string): Promise<void> {
        await apiClient.delete(`/apply/cover-letters/${clId}`);
    },

    /**
     * Lấy thông tin Profile cá nhân
     */
    async getMyProfile(): Promise<any> {
        const response = await apiClient.get('/auth/profile');
        return response.data;
    },

    /**
     * Cập nhật thông tin Profile cá nhân
     */
    async updateMyProfile(payload: any): Promise<any> {
        const response = await apiClient.patch('/auth/profile', payload);
        return response.data;
    }
};