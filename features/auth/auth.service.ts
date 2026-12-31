import apiClient from '@/lib/api-client';

export const authService = {
    login: async (payload: any) => {
        const response = await apiClient.post('/auth/login', payload);
        return response.data;
    },

    register: async (payload: any) => {
        const response = await apiClient.post('/auth/register', payload);
        return response.data;
    },

    socialLogin: async (provider: 'google' | 'linkedin', payload: any) => {
        const endpoint = provider === 'google' ? '/auth/google' : '/auth/linkedin';
        const response = await apiClient.post(endpoint, payload);
        return { data: response.data, status: response.status };
    },

    forgotPassword: async (email: string) => {
        const response = await apiClient.post('/auth/forgot-password', { email });
        return response.data;
    },

    resetPassword: async (payload: any) => {
        const response = await apiClient.post('/auth/reset-password', payload);
        return response.data;
    },

    changePassword: async (current_password: string, new_password: string) => {
        const response = await apiClient.patch('/auth/change-password', { current_password, new_password });
        return response.data;
    },

    /** Sends a link to the new address; nothing changes until it is opened. */
    changeEmail: async (new_email: string, password: string): Promise<{ message: string }> =>
        (await apiClient.post('/auth/me/email', { new_email, password })).data,

    confirmEmailChange: async (token: string): Promise<{ message: string }> =>
        (await apiClient.post('/auth/confirm-email-change', { token })).data,

    acceptPolicy: async (purposes: string[]): Promise<{ message: string }> => (await apiClient.post('/auth/me/consents', { purposes })).data,
    policySeen: async () => { await apiClient.post('/auth/me/policy-seen'); },
    stopProcessing: async (): Promise<{ message: string }> => (await apiClient.post('/auth/me/processing/stop')).data,
    resumeProcessing: async (purposes: string[]): Promise<{ message: string }> => (await apiClient.post('/auth/me/processing/resume', { purposes })).data,
    eraseData: async (): Promise<{ message: string }> => (await apiClient.post('/auth/me/erase', undefined, { timeout: 120_000 })).data,

    deleteAccount: async () => {
        const response = await apiClient.delete('/auth/me/anonymize');
        return response.data;
    },

    verifyAccount: async (token: string) => {
        const response = await apiClient.get(`/auth/verify?token=${token}`);
        return response.data;
    }
};