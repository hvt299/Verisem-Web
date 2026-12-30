import { useState, useEffect, useCallback } from 'react';
import { jobService } from './job.service';
import { Job } from '@/types';
import toast from 'react-hot-toast';

/** Close or reopen a job after a confirmation; returns the new status, or null when nothing changed. */
export async function setJobStatusWithToast(jobId: string, status: 'open' | 'closed') {
    if (status === 'closed' && !confirm("Đóng tin này? Ứng viên sẽ không thấy tin và không nộp hồ sơ được nữa. Các hồ sơ đã nhận vẫn được giữ, và bạn có thể mở lại tin.")) return null;
    try {
        const res = await jobService.setJobStatus(jobId, status);
        toast.success(res.message);
        return res.job_status;
    } catch (error: any) {
        toast.error(error.response?.data?.detail || "Không đổi được trạng thái tin");
        return null;
    }
}

/**
 * Hook quản lý danh sách Jobs và thao tác Đóng, Mở lại, Xóa
 */
export function useJobList() {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchJobs = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await jobService.getJobs();
            setJobs(data);
        } catch (error) {
            toast.error("Không thể tải danh sách công việc");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchJobs();
    }, [fetchJobs]);

    /** Only jobs without applications can be deleted; the server refuses the others (409). */
    const deleteJobs = async (jobIds: string[]) => {
        const deleted: string[] = [];
        let refused = '';
        for (const id of jobIds) {
            try {
                await jobService.deleteJob(id);
                deleted.push(id);
            } catch (error: any) {
                refused = error.response?.data?.detail || "Lỗi khi xóa chiến dịch";
            }
        }
        if (deleted.length) {
            setJobs(prev => prev.filter(job => !deleted.includes(job.id)));
            toast.success(`Đã xóa ${deleted.length} chiến dịch`);
        }
        if (refused) toast.error(jobIds.length > 1 ? `${jobIds.length - deleted.length} chiến dịch chưa xóa được. ${refused}` : refused);
    };

    const deleteJob = async (jobId: string) => {
        if (!confirm("Xóa chiến dịch này? Chiến dịch chưa có hồ sơ ứng tuyển nào.")) return;
        await deleteJobs([jobId]);
    };

    const changeStatus = async (jobId: string, status: 'open' | 'closed') => {
        const newStatus = await setJobStatusWithToast(jobId, status);
        if (newStatus) setJobs(prev => prev.map(job => job.id === jobId ? { ...job, status: newStatus as Job['status'] } : job));
    };

    return { jobs, isLoading, fetchJobs, deleteJob, deleteJobs, changeStatus };
}

/**
 * Hook lấy Bảng xếp hạng ứng viên cho 1 Job
 */
export function useJobRanking(jobId: string) {
    const [jobInfo, setJobInfo] = useState<Job | null>(null);
    const [companyInfo, setCompanyInfo] = useState<any>(null);
    const [candidates, setCandidates] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchRanking = useCallback(async () => {
        if (!jobId) return;
        setIsLoading(true);
        try {
            const data = await jobService.getJobRanking(jobId);
            setJobInfo(data.job_info);
            setCandidates(data.leaderboard);
            if (data.company_info) setCompanyInfo(data.company_info);
        } catch (error) {
            toast.error("Không thể tải danh sách ứng viên!");
        } finally {
            setIsLoading(false);
        }
    }, [jobId]);

    useEffect(() => {
        fetchRanking();
    }, [fetchRanking]);

    return { jobInfo, setJobInfo, companyInfo, candidates, setCandidates, isLoading, refetch: fetchRanking };
}