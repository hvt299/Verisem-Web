
'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/useAuthStore';
import { jobService } from '@/features/job/job.service';
import { useSubscriptionPlans } from '@/hooks/useSubscriptionPlans';
import { getTierBadgeConfig } from '@/utils/tier-colors';
import { useWorkspace } from '@/features/workspace/useWorkspace';
import { useTranslation } from '@/store/useLanguageStore';
import JobCampaignForm from '@/components/jobs/JobCampaignForm/JobCampaignForm';
import { copyJobToFormData, mapFormDataToJobPayload, createInitialJobFormData } from '@/components/jobs/JobCampaignForm/job-form.utils';
import { ROUTES } from '@/constants/routes';
import { JobFormData } from '@/types';

export default function CreateEnterpriseJobPage() {
    return <Suspense><CreateJob /></Suspense>;
}

function CreateJob() {
    const router = useRouter();
    // "Create a job from this one": /hr/jobs/create?from=<job id>
    const fromId = useSearchParams().get('from');
    const [initialData, setInitialData] = useState<JobFormData | null>(fromId ? null : createInitialJobFormData);

    useEffect(() => {
        if (!fromId) return;
        jobService.getJobById(fromId)
            .then(job => {
                setInitialData(copyJobToFormData(job));
                toast.success('Đã chép nội dung tin. Chọn hạn nộp mới trước khi đăng');
            })
            .catch(() => {
                toast.error('Không mở được tin để chép. Bạn có thể tạo tin mới từ đầu');
                setInitialData(createInitialJobFormData());
            });
    }, [fromId]);

    const { user } = useAuthStore();
    const [isLoading, setIsLoading] = useState(false);

    const { t } = useTranslation();
    const { needsJobApproval } = useWorkspace();

    // Open jobs of the whole company, counted by the server: a member's own list holds only assigned jobs.
    const [quota, setQuota] = useState<{ active_jobs: number; max_active_jobs: number } | null>(null);
    useEffect(() => {
        jobService.getActiveJobQuota().then(setQuota).catch(() => setQuota(null));
    }, []);
    const isQuotaExceeded = !!quota && quota.active_jobs >= quota.max_active_jobs;

    const { data: plansRes } = useSubscriptionPlans('hr');

    const unlockPlan = plansRes?.data?.find((p: any) => p.features?.can_customize_ai_weights);
    const unlockPlanName = unlockPlan?.name || 'Enterprise';
    const unlockBadgeConfig = getTierBadgeConfig(unlockPlan?.tier_level || 3);

    const handleCreate = async (formData: any) => {
        setIsLoading(true);
        try {
            const payload = mapFormDataToJobPayload(formData, user?.company_id);
            const res = await jobService.createJob(payload);
            toast.success(res.pending_approval ? res.message : 'Xuất bản chiến dịch tuyển dụng thành công!');
            router.push(ROUTES.HR_JOBS);
        } catch (error: any) {
            toast.error(error.response?.data?.detail || 'Lỗi hệ thống khi tạo Job');
        } finally {
            setIsLoading(false);
        }
    };

    if (!initialData) {
        return <div className="flex justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary-600" /></div>;
    }

    return (
        <JobCampaignForm
            mode="create"
            initialData={initialData}
            isSubmitting={isLoading}
            onSubmit={handleCreate}
            submitLabel={needsJobApproval ? t('contact.approval.ask') : 'Hoàn tất & Xuất bản Job'}
            maxActiveJobs={quota?.max_active_jobs}
            isQuotaExceeded={isQuotaExceeded}
            unlockBadgeConfig={unlockBadgeConfig}
            unlockPlanName={unlockPlanName}
        />
    );
}