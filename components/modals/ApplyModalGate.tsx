'use client';
import { useUIStore } from '@/store/useUIStore';
import ApplyModal from './ApplyModal';
import { useTranslation } from '@/store/useLanguageStore';

export default function ApplyModalGate() {
    const { t } = useTranslation();
    const { isApplyModalOpen, applyJobId, applyJobTitle, closeApplyModal } = useUIStore();

    if (!isApplyModalOpen || !applyJobId) return null;

    return (
        <ApplyModal
            jobId={applyJobId}
            jobTitle={applyJobTitle || t('common.ui.apply_position')}
            onClose={closeApplyModal}
        />
    );
}