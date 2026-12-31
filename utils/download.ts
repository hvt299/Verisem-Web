import type { AxiosRequestConfig, AxiosResponse } from 'axios';
import toast from 'react-hot-toast';
import apiClient from '@/lib/api-client';

/** The message the API sent with an error, or `fallback`. */
export const apiError = (error: unknown, fallback: string): string => {
    const detail = (error as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
    return typeof detail === 'string' ? detail : fallback;
};

/** Requests a file and saves it under the server's name, or `name` when given. */
export async function downloadFile(config: AxiosRequestConfig, failed: string, name?: string): Promise<AxiosResponse<Blob> | null> {
    try {
        const res = await apiClient.request<Blob>({ ...config, responseType: 'blob' });
        const fromServer = /filename="?([^";]+)"?/.exec(String(res.headers['content-disposition'] || ''))?.[1];
        const url = URL.createObjectURL(res.data);
        const a = document.createElement('a');
        a.href = url;
        a.download = name || fromServer || 'download';
        a.click();
        URL.revokeObjectURL(url);
        return res;
    } catch (error) {
        const status = (error as { response?: { status?: number } })?.response?.status;
        // 401, 403, 429, 5xx and network errors are already announced by api-client
        if (status && status < 429 && status !== 401 && status !== 403) toast.error(apiError(error, failed));
        return null;
    }
}
