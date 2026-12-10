
'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/useAuthStore';
import { jobService } from '@/features/job/job.service';
import { JobFormData } from '@/types';
import JobCampaignForm from '@/components/jobs/JobCampaignForm/JobCampaignForm';
import { mapJobToFormData, mapFormDataToJobPayload } from '@/components/jobs/JobCampaignForm/job-form.utils';
import { ROUTES } from '@/constants/routes';
import { useSubscriptionPlans } from '@/hooks/useSubscriptionPlans';
import { useSubscription } from '@/hooks/useSubscription';
import { getTierBadgeConfig } from '@/utils/tier-colors';

export default function EditEnterpriseJobPage({ params }: { params: Promise<{ id: string }> }) {
    const { id: jobId } = use(params);
    const router = useRouter();
    const { user } = useAuthStore();
    const [isLoading, setIsLoading] = useState(false);
    const [initialData, setInitialData] = useState<JobFormData | null>(null);
    const [editCount, setEditCount] = useState(0);

    const { data: plansRes } = useSubscriptionPlans('hr');
    const unlockPlan = plansRes?.data?.find((p: any) => p.features?.can_customize_ai_weights);
    const unlockPlanName = unlockPlan?.name || 'Enterprise';
    const unlockBadgeConfig = getTierBadgeConfig(unlockPlan?.tier_level || 3);
    const { data: myPlanRes } = useSubscription();
    const currentPlanCode = myPlanRes?.data?.current_plan_code || 'hr_free';
    const maxEdits: number | undefined = plansRes?.data?.find((p: any) => p.plan_code === currentPlanCode)?.features?.max_job_edits;

    useEffect(() => {
        const fetchJob = async () => {
            try {
                const job = await jobService.getJobById(jobId);
                setEditCount(job.edit_count || 0);
                const normalizedFormData = mapJobToFormData(job);
                setInitialData(normalizedFormData);
            } catch (error) {
                toast.error('Không thể tải thông tin chiến dịch');
                router.push(ROUTES.HR_JOBS);
            }
        };
        fetchJob();
    }, [jobId, router]);

    const handleUpdate = async (formData: any) => {
        setIsLoading(true);
        try {
            const payload = mapFormDataToJobPayload(formData, user?.company_id);
            const res: any = await jobService.updateJob(jobId, payload);
            toast.success(res?.message || 'Cập nhật chiến dịch thành công!');
            router.push(ROUTES.HR_JOBS);
        } catch (error: any) {
            toast.error(error.response?.data?.detail || 'Lỗi hệ thống khi cập nhật Job');
        } finally {
            setIsLoading(false);
        }
    };

    if (!initialData) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <>
        {maxEdits !== undefined && maxEdits < 999 && (
            <div className={`mb-4 px-4 py-3 rounded-xl border text-sm font-medium ${editCount >= maxEdits ? 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-300' : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'}`}>
                Đã sửa <b>{editCount}/{maxEdits}</b> lần theo gói cước. Lưu khi không có thay đổi, hoặc chỉ đổi phòng ban, không tính lượt sửa.
            </div>
        )}
        <JobCampaignForm
            mode="edit"
            initialData={initialData}
            isSubmitting={isLoading}
            onSubmit={handleUpdate}
            submitLabel="Cập nhật Chiến dịch"
            unlockBadgeConfig={unlockBadgeConfig}
            unlockPlanName={unlockPlanName}
        />
        </>
    );
}