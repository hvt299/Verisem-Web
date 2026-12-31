import apiClient from '@/lib/api-client';
import type { Company } from '@/types';

export interface InvitationPreview {
    state: 'register' | 'login' | 'wrong_account' | 'accept' | 'member' | 'blocked';
    email: string;
    company_name: string;
    reason: string | null;
}

export interface Department {
    id: string;
    company_id: string;
    name: string;
    description?: string | null;
    member_count: number;
    job_count: number;
}

export const companyService = {
    lookupTax: async (taxCode: string) => {
        const response = await apiClient.get(`/companies/lookup-tax/${taxCode}`);
        return response.data;
    },

    getSettings: async () => {
        const response = await apiClient.get('/companies/settings');
        return response.data;
    },

    updateSettings: async (payload: any) => {
        const response = await apiClient.patch('/companies/settings', payload);
        return response.data;
    },

    getMembers: async () => {
        const response = await apiClient.get('/companies/members');
        return response.data;
    },

    // ---- Phòng ban (P3 nhóm 3): chỉ là nhãn tổ chức, không dùng để phân quyền ----
    getDepartments: async (): Promise<Department[]> => {
        const response = await apiClient.get('/companies/departments');
        return response.data;
    },

    createDepartment: async (name: string, description?: string): Promise<Department> => {
        const response = await apiClient.post('/companies/departments', { name, description: description || null });
        return response.data;
    },

    updateDepartment: async (id: string, payload: { name?: string; description?: string | null }) => {
        const response = await apiClient.patch(`/companies/departments/${id}`, payload);
        return response.data;
    },

    deleteDepartment: async (id: string) => {
        const response = await apiClient.delete(`/companies/departments/${id}`);
        return response.data;
    },

    setMemberDepartment: async (userId: string, departmentId: string | null) => {
        const response = await apiClient.patch(`/companies/members/${userId}/department`, { department_id: departmentId });
        return response.data;
    },

    getPublicCompanies: async (params?: { page?: number; page_size?: number; q?: string }) => {
        const response = await apiClient.get('/companies/public/list', { params });
        if (Array.isArray(response.data)) {
            return response.data;
        }
        return response.data?.items || [];
    },

    /** One page of public companies whose name holds the text, for a picker that searches while typing. */
    searchPublicCompanies: async (name: string, page: number): Promise<{ items: Company[]; total_pages: number }> => {
        const { data } = await apiClient.get('/companies/public/list', { params: { name: name || undefined, page, page_size: 20 } });
        return { items: data.items || [], total_pages: data.total_pages || 1 };
    },

    /** Every public company: the first page tells how many follow, the others load side by side. */
    getAllPublicCompanies: async (): Promise<Company[]> => {
        const page = async (n: number) =>
            (await apiClient.get('/companies/public/list', { params: { page: n, page_size: 100 } })).data;
        const first = await page(1);
        const rest = await Promise.all(Array.from({ length: Math.max(0, (first.total_pages || 1) - 1) }, (_, i) => page(i + 2)));
        const byId = new Map<string, Company>();
        [first, ...rest].forEach(p => (p.items || []).forEach((c: Company) => byId.set(c.id, c)));
        return [...byId.values()];
    },

    previewInvitation: async (token: string): Promise<InvitationPreview> => {
        const response = await apiClient.post('/companies/invite/preview', { token });
        return response.data;
    },

    acceptInvitation: async (token: string): Promise<{ message: string }> => {
        const response = await apiClient.post('/companies/invite/accept', { token });
        return response.data;
    },

    inviteMember: async (email: string) => {
        const response = await apiClient.post('/companies/invite', { email });
        return response.data;
    },

    updateMemberRole: async (userId: string, role: string) => {
        const response = await apiClient.patch(`/companies/members/${userId}/role`, { role });
        return response.data;
    },

    removeMember: async (userId: string) => {
        const response = await apiClient.delete(`/companies/members/${userId}`);
        return response.data;
    },

    getAdminDashboard: async () => {
        const response = await apiClient.get('/admin/dashboard/metrics');
        return response.data.data;
    },

    getAdminAnalytics: async (days: number = 14) => {
        const response = await apiClient.get('/admin/analytics', { params: { days } });
        return response.data.data;
    },

    getAdminCompanies: async () => {
        const response = await apiClient.get('/admin/companies');
        return response.data;
    },

    verifyCompany: async (
        companyId: string,
        payload: {
            approve: boolean;
            rejection_reason: string | null;
        }
    ) => {
        const response = await apiClient.patch(
            `/admin/companies/${companyId}/verify`,
            payload
        );
        return response.data;
    },

    updateCompanyByAdmin: async (companyId: string, payload: any) => {
        const response = await apiClient.patch(
            `/admin/companies/${companyId}`,
            payload
        );
        return response.data;
    },

    getAdminUsers: async (params?: { role?: string; search?: string }) => {
        const response = await apiClient.get('/admin/users', { params });
        return response.data;
    },

    updateUserRole: async (userId: string, newRole: string) => {
        const response = await apiClient.patch(
            `/admin/users/${userId}/role`,
            { role: newRole }
        );
        return response.data;
    },

    updateUserStatus: async (userId: string, isActive: boolean) => {
        const response = await apiClient.patch(
            `/admin/users/${userId}/status`,
            { is_active: isActive }
        );
        return response.data;
    },

    getAuditLogs: async (params?: any) => {
        const response = await apiClient.get('/admin/audit-logs', { params });
        return response.data.data;
    },

    // isPrivate (SEC-06): documents with business or personal data, e.g. the KYC licence. The API
    // stores them as private files and returns a short-lived link instead of a public URL.
    uploadFile: async (formData: FormData, isPrivate = false) => {
        const response = await apiClient.post('/upload', formData, {
            params: isPrivate ? { private: true } : undefined,
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },
};