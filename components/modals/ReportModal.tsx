'use client';

import { useState } from 'react';
import { Flag, Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import apiClient from '@/lib/api-client';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';

const REASONS = ['scam', 'fake', 'spam', 'offensive', 'other'] as const;

const detail = (e: unknown) =>
    (e as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;

/**
 * Báo cáo vi phạm một tin tuyển dụng, một công ty hoặc một đánh giá công ty (P3, chốt 06/12).
 * Gửi POST /system/reports; Admin xử lý ở /admin/reports.
 */
export default function ReportModal({ targetType, targetId, targetName, onClose }: {
    targetType: 'job' | 'company' | 'review';
    targetId: string;
    targetName?: string;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { user } = useAuthStore();
    const [reason, setReason] = useState<(typeof REASONS)[number]>('scam');
    const [description, setDescription] = useState('');
    const [email, setEmail] = useState(user?.email || '');
    const [isSending, setIsSending] = useState(false);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (description.trim().length < 10) return toast.error(t('common.report.too_short', undefined, 'Mô tả cần ít nhất 10 ký tự'));
        if (!email.trim()) return toast.error(t('common.report.email_required', undefined, 'Vui lòng nhập email'));
        setIsSending(true);
        try {
            await apiClient.post('/system/reports', {
                target_type: targetType,
                target_id: targetId,
                // Lưu nhãn tiếng Việt để Admin đọc được, không phụ thuộc ngôn ngữ người báo cáo.
                reason: VI_REASONS[reason],
                description: description.trim(),
                reporter_email: email.trim(),
            });
            toast.success(t('common.report.success', undefined, 'Đã gửi báo cáo. Cảm ơn bạn.'));
            onClose();
        } catch (err) {
            const d = detail(err);
            toast.error(typeof d === 'string' ? d : t('common.report.error', undefined, 'Không gửi được báo cáo'));
        } finally {
            setIsSending(false);
        }
    };

    const field = 'w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-white outline-none focus:border-primary-500';

    return (
        <div className="fixed inset-0 bg-slate-900/60 z-90 flex items-center justify-center p-4" onClick={onClose}>
            <form onSubmit={submit} onClick={(e) => e.stopPropagation()}
                className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            <Flag className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                            {targetType === 'job' ? t('common.report.title_job', undefined, 'Báo cáo tin tuyển dụng')
                                : targetType === 'review' ? t('common.report.title_review', undefined, 'Báo cáo đánh giá')
                                : t('common.report.title_company', undefined, 'Báo cáo công ty')}
                        </h3>
                        {targetName && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 truncate">{targetName}</p>}
                    </div>
                    <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400"><X className="w-4 h-4" /></button>
                </div>

                <div className="p-6 space-y-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t('common.report.intro', undefined, 'Báo cáo sẽ được Quản trị viên xem xét.')}</p>
                    <label className="block">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{t('common.report.reason', undefined, 'Lý do')}</span>
                        <select value={reason} onChange={(e) => setReason(e.target.value as typeof reason)} className={`${field} mt-1.5`}>
                            {REASONS.map(r => <option key={r} value={r}>{t(`common.report.reasons.${r}`, undefined, VI_REASONS[r])}</option>)}
                        </select>
                    </label>
                    <label className="block">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{t('common.report.description', undefined, 'Mô tả chi tiết')}</span>
                        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={2000}
                            placeholder={t('common.report.description_placeholder', undefined, 'Tối thiểu 10 ký tự')} className={`${field} mt-1.5 resize-none`} />
                    </label>
                    <label className="block">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{t('common.report.email', undefined, 'Email nhận phản hồi')}</span>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} readOnly={!!user?.email}
                            className={`${field} mt-1.5 ${user?.email ? 'opacity-70' : ''}`} />
                    </label>
                </div>

                <div className="px-6 pb-6 flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl">
                        {t('common.report.cancel', undefined, 'Hủy')}
                    </button>
                    <button type="submit" disabled={isSending} className="px-4 py-2.5 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl flex items-center gap-2 disabled:opacity-60">
                        {isSending && <Loader2 className="w-4 h-4 animate-spin" />}
                        {t('common.report.submit', undefined, 'Gửi báo cáo')}
                    </button>
                </div>
            </form>
        </div>
    );
}

const VI_REASONS: Record<(typeof REASONS)[number], string> = {
    scam: 'Lừa đảo / thu phí ứng viên',
    fake: 'Thông tin sai sự thật',
    spam: 'Spam / đăng trùng lặp',
    offensive: 'Nội dung phản cảm, phân biệt đối xử',
    other: 'Khác',
};
