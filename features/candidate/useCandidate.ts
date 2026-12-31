import { useState, useEffect, useCallback } from 'react';
import { candidateService } from './candidate.service';
import { jobService } from '@/features/job/job.service';
import { PoolCandidate, Job, JobStatus } from '@/types';
import toast from 'react-hot-toast';
import { useCredits } from '@/hooks/useCredits';

/** Thông báo lỗi `detail` mà backend trả về, nếu có. */
const apiDetail = (error: unknown): string | undefined => {
    const detail = (error as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
    return typeof detail === 'string' ? detail : undefined;
};

/** A new file of someone already in the pool, waiting for HR's choice. */
export interface NewCvVersion {
    id: string;
    newFile: string;
    existing: { cv_id?: string; full_name?: string | null; filename?: string | null; created_at?: string | null };
}

export function useTalentPool() {
    const { checkCredits, invalidateCredits } = useCredits();
    const [candidates, setCandidates] = useState<PoolCandidate[]>([]);
    const [jobs, setJobs] = useState<Job[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [isMapping, setIsMapping] = useState(false);
    const [newVersions, setNewVersions] = useState<NewCvVersion[]>([]);
    const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });

    /** silent: tải lại mà không thay cả trang bằng skeleton (sau khi xóa) */
    const fetchData = useCallback(async (silent: boolean = false) => {
        if (!silent) setIsLoading(true);
        setHasError(false);
        try {
            const [cvData, jobData] = await Promise.all([
                candidateService.getCandidatePool(),
                jobService.getJobs()
            ]);
            setCandidates(cvData);
            setJobs(jobData.filter(j => j.status === JobStatus.OPEN));
        } catch (error) {
            if (silent) toast.error("Lỗi khi tải dữ liệu hệ thống");
            else setHasError(true);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const uploadFiles = async (files: FileList | null) => {
        if (!files || files.length === 0) return;

        const MAX_FILE_SIZE = 5 * 1024 * 1024;
        const validFiles = Array.from(files).filter(file => file.size <= MAX_FILE_SIZE);

        if (validFiles.length < files.length) {
            toast.error(`Đã bỏ qua ${files.length - validFiles.length} file vì vượt quá giới hạn 5MB.`);
        }

        if (validFiles.length === 0) return;

        setIsUploading(true);
        setUploadProgress({ current: 0, total: validFiles.length });
        let successCount = 0;
        const waiting: NewCvVersion[] = [];

        for (let i = 0; i < validFiles.length; i++) {
            const formData = new FormData();
            formData.append('file', validFiles[i]);
            formData.append('consent_confirmed', 'true'); // the page asks for it before the upload
            setUploadProgress(prev => ({ ...prev, current: i + 1 }));

            try {
                const data = await candidateService.uploadCV(formData);
                if (data.pending_cv_id) {
                    waiting.push({ id: data.pending_cv_id, newFile: validFiles[i].name, existing: { ...data.existing, cv_id: data.cv_id } });
                } else if (data.is_existing) {
                    toast.error(`${validFiles[i].name}: ${data.message}`, { duration: 5000 });
                } else {
                    successCount++;
                }
            } catch (error: any) {
                toast.error(`Lỗi ${validFiles[i].name}: ${error.response?.data?.detail || 'Lỗi file'}`);
            }
        }

        setIsUploading(false);
        // Two files of one person: only the last upload is still waiting on the server.
        setNewVersions(waiting.filter((v, i) => !waiting.slice(i + 1).some(later => later.existing.cv_id === v.existing.cv_id)));
        if (successCount > 0) toast.success(`Đã thêm ${successCount} CV mới vào Kho`);
        await fetchData();
    };

    /** `replaceIds`: the new files to use; for the others the pool keeps the CV it has. */
    const answerNewVersions = async (replaceIds: string[]) => {
        const results = await Promise.allSettled(
            newVersions.map(v => candidateService.answerNewVersion(v.id, replaceIds.includes(v.id))));
        setNewVersions([]);
        const failed = results.find((r): r is PromiseRejectedResult => r.status === 'rejected');
        if (failed) toast.error(apiDetail(failed.reason) || 'Có CV chưa thay được. Hãy tải file lên lại.');
        else if (replaceIds.length > 0) toast.success(`Đã thay ${replaceIds.length} CV bằng bản mới`);
        await fetchData(true);
    };

    const deleteCV = async (cvId: string, filename: string) => {
        if (!confirm(`Bạn có chắc chắn muốn xóa vĩnh viễn ${filename} khỏi hệ thống không? Dữ liệu ứng tuyển ở các chiến dịch cũng sẽ bị xóa.`)) return;
        try {
            await candidateService.deleteCV(cvId);
            toast.success("Đã xóa vĩnh viễn CV");
            await fetchData(true);
        } catch (error) {
            toast.error(apiDetail(error) || "Lỗi khi xóa CV");
        }
    };

    const MAX_BULK_DELETE = 100;

    /** Trả về danh sách id đã xóa (rỗng nếu người dùng hủy hoặc lỗi). */
    const bulkDeleteCVs = async (cvIds: string[]): Promise<string[]> => {
        if (cvIds.length === 0) return [];
        if (cvIds.length > MAX_BULK_DELETE) {
            toast.error(`Mỗi lần chỉ xóa được tối đa ${MAX_BULK_DELETE} CV.`);
            return [];
        }
        if (!confirm(`Xóa vĩnh viễn ${cvIds.length} CV đã chọn? Ứng viên tương ứng cũng sẽ bị gỡ khỏi các chiến dịch.`)) return [];
        try {
            const res = await candidateService.bulkDeleteCVs(cvIds);
            if (res.deleted_ids.length > 0) await fetchData(true);
            if (res.deleted_ids.length > 0) toast.success(`Đã xóa ${res.deleted_ids.length} CV.`);
            if (res.skipped.length > 0) {
                const reasons = Array.from(new Set(res.skipped.map(s => s.reason))).join(' · ');
                toast.error(`Bỏ qua ${res.skipped.length} CV: ${reasons}`, { duration: 6000 });
            }
            return res.deleted_ids;
        } catch (error) {
            toast.error(apiDetail(error) || "Lỗi khi xóa CV hàng loạt");
            return [];
        }
    };

    const mapCvToJob = async (cvId: string, jobId: string) => {
        if (!cvId || !jobId) return toast.error("Vui lòng chọn một chiến dịch");

        // 1. Gatekeeper Check (Giả định giá 1 action = 1 Credit)
        if (!checkCredits(1, "Chấm điểm CV AI")) return false;

        try {
            await candidateService.mapCvToJob(cvId, jobId);
            toast.success("Đã đưa ứng viên vào chiến dịch & bắt đầu chấm điểm AI");

            // 2. Đồng bộ số dư
            invalidateCredits();
            return true;
        } catch (error: any) {
            toast.error(error.response?.data?.detail || "Lỗi khi ghép CV");
            return false;
        }
    };

    const mapMultipleCvsToJob = async (cvIds: string[], jobId: string) => {
        if (!cvIds || cvIds.length === 0 || !jobId) return toast.error("Vui lòng chọn ứng viên và chiến dịch");

        // 1. Gatekeeper Check (Giả định Batch Cost = số lượng CV)
        if (!checkCredits(cvIds.length, "Chấm điểm hàng loạt")) return false;

        setIsMapping(true);
        try {
            const res = await candidateService.mapMultipleCvsToJob(cvIds, jobId);

            if (res.successful_maps > 0) {
                toast.success(res.message);
                if (res.errors && res.errors.length > 0) {
                    toast.error(`Có ${res.errors.length} hồ sơ gặp lỗi khi ghép.`);
                }

                // 2. Đồng bộ số dư
                invalidateCredits();
                return true;
            } else {
                toast.error("Không có hồ sơ nào được ghép thành công.");
                return false;
            }
        } catch (error: any) {
            toast.error(error.response?.data?.detail || "Lỗi khi ghép CV hàng loạt");
            return false;
        } finally {
            setIsMapping(false);
        }
    };

    /** Gắn nhãn/ghi chú cho một người; trả về true nếu thành công. */
    const savePoolLabels = async (row: PoolCandidate, tags: string[], note: string | null) => {
        try {
            const res = await candidateService.setPoolLabels(row.pool_key, tags, note);
            setCandidates(prev => prev.map(c => c.pool_key === row.pool_key ? { ...c, tags: res.tags, pool_note: note } : c));
            toast.success("Đã cập nhật nhãn");
            return true;
        } catch (error) {
            toast.error(apiDetail(error) || "Lỗi khi lưu nhãn");
            return false;
        }
    };

    return {
        candidates,
        savePoolLabels,
        jobs,
        isLoading,
        hasError,
        isUploading,
        uploadProgress,
        isMapping,
        uploadFiles,
        newVersions,
        answerNewVersions,
        deleteCV,
        bulkDeleteCVs,
        mapCvToJob,
        mapMultipleCvsToJob,
        refetch: (silent = false) => fetchData(silent)
    };
}