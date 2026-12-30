'use client';

import { useState, useEffect } from 'react';
import { X, FileText, Send, Loader2, ShieldCheck, UploadCloud, ChevronDown, Activity, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import apiClient from '@/lib/api-client';
import { applicationService } from '@/features/application/application.service';
import { ROUTES } from '@/constants/routes';
import { useSubscription } from '@/hooks/useSubscription';
import { useSubscriptionPlans } from '@/hooks/useSubscriptionPlans';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@/store/useLanguageStore';
import { getCvWarning } from '@/utils/score';
import { jobService } from '@/features/job/job.service';
import { ScreeningQuestion } from '@/types';
import { inputClass, labelClass } from '@/components/ui/Dialog';

interface ApplyModalProps {
    jobId: string;
    jobTitle: string;
    onClose: () => void;
}

export default function ApplyModal({ jobId, jobTitle, onClose }: ApplyModalProps) {
    const { t } = useTranslation();
    const [cvList, setCvList] = useState<any[]>([]);
    const [isLoadingCvs, setIsLoadingCvs] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Lấy thông tin gói cước
    const { data: myPlanRes } = useSubscription();
    const { data: plansRes } = useSubscriptionPlans('applicant');

    // Tính toán hạn mức
    const currentPlanCode = myPlanRes?.data?.current_plan_code || 'app_free';
    const currentPlan = plansRes?.data?.find((p: any) => p.plan_code === currentPlanCode);
    const maxAppliesPerDay = currentPlan?.features?.max_job_applies_per_day || 5;

    // Lấy danh sách lịch sử ứng tuyển để đếm số lượt nộp trong ngày hôm nay
    const { data: applicationsRes, isLoading: isLoadingApps } = useQuery({
        queryKey: ['my-applications'],
        queryFn: async () => {
            const res = await apiClient.get('/apply/my-applications');
            return res.data?.data || res.data || [];
        }
    });

    // Đếm số đơn nộp trong 24h qua (theo ngày hiện tại)
    const todayStr = new Date().toLocaleDateString('vi-VN');
    const todayAppliesCount = Array.isArray(applicationsRes)
        ? applicationsRes.filter(app => {
            const applyDate = app.applied_at?.$date || app.applied_at || app.created_at;
            if (!applyDate) return false;
            return new Date(applyDate).toLocaleDateString('vi-VN') === todayStr;
        }).length
        : 0;

    const isQuotaExceeded = todayAppliesCount >= maxAppliesPerDay;

    const [selectedCvId, setSelectedCvId] = useState('');
    const [clList, setClList] = useState<any[]>([]);
    const [selectedClId, setSelectedClId] = useState('');
    const [agreeRules, setAgreeRules] = useState(false);
    const [keepProfile, setKeepProfile] = useState(false); // a separate choice, never ticked beforehand
    // Questions of the employer. `null` while they load: sending without them would be refused.
    const [questions, setQuestions] = useState<ScreeningQuestion[] | null>(null);
    const [answers, setAnswers] = useState<Record<string, string>>({});

    useEffect(() => {
        jobService.getPublicJobById(jobId).then(job => setQuestions(job.screening_questions || [])).catch(() => setQuestions([]));
    }, [jobId]);

    useEffect(() => {
        const fetchCVs = async () => {
            try {
                const res = await apiClient.get('/apply/library');
                const cvData = res.data?.data || res.data || [];
                const cvs = Array.isArray(cvData) ? cvData : [];
                setCvList(cvs);
                setSelectedCvId(prev => prev || cvs.find((cv: any) => cv.is_primary)?.id || '');
            } catch (error) {
            } finally {
                setIsLoadingCvs(false);
            }
        };
        const fetchCLs = async () => {
            try {
                const res = await apiClient.get('/apply/cover-letters');
                const clData = res.data?.data || res.data || [];
                setClList(Array.isArray(clData) ? clData : []);
            } catch (error) {}
        };
        fetchCVs();
        fetchCLs();
    }, []);

    const selectedCvWarning = getCvWarning(cvList.find(cv => cv.id === selectedCvId)?.candidate_info);

    const handleSubmit = async () => {
        if (!selectedCvId) return toast.error(t('applicant.apply.select_cv_error'));
        if (!agreeRules) return toast.error(t('applicant.apply.agree_error'));

        const missing = questions?.find(q => q.required && !answers[q.question]?.trim());
        if (missing) return toast.error(t('contact.questions.answer_required', { question: missing.question }));

        setIsSubmitting(true);
        try {
            const res = await applicationService.applyForJob(jobId, {
                cv_document_id: selectedCvId,
                cover_letter_id: selectedClId || undefined,
                answers: (questions || []).map(q => ({ question: q.question, answer: answers[q.question] || '' })),
                keep_profile: keepProfile
            });
            toast.success(res.message || t('applicant.apply.success'));
            onClose();
        } catch (err: any) {
            toast.error(err.response?.data?.detail || t('applicant.apply.error'));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-100 flex items-center justify-center px-4 pt-4 pb-20 sm:p-0">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 transition-opacity animate-in fade-in"
                onClick={!isSubmitting ? onClose : undefined}
            />

            {/* Modal Panel */}
            <div className="relative bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 gap-4">
                    <div className="flex-1 pr-4">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <Send className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            {t('applicant.apply.title')}
                        </h2>
                        <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 mt-1 line-clamp-2">{jobTitle}</p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-info-50 dark:bg-info-500/10 border border-info-100 dark:border-info-500/20 rounded-lg">
                            <Activity className="w-4 h-4 text-info-600 dark:text-info-400" />
                            <div className="flex flex-col">
                                <span className="text-[11px] font-semibold text-info-600 dark:text-info-400">{t('applicant.apply.today')}</span>
                                <span className={`text-xs font-bold ${isQuotaExceeded ? 'text-error-600 dark:text-error-400' : 'text-info-700 dark:text-info-300'}`}>
                                    {isLoadingApps ? '...' : todayAppliesCount} / {t('applicant.apply.turns', { max: maxAppliesPerDay })}
                                </span>
                            </div>
                        </div>

                        <button
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-white bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors shrink-0 border border-slate-200 dark:border-slate-700 sm:border-transparent sm:bg-transparent"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Body (Scrollable) */}
                <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">

                    {/* Khối 1: Chọn CV */}
                    <div className="space-y-3">
                        <label className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                            <FileText className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                            {t('applicant.apply.step_cv')} <span className="text-rose-600 dark:text-rose-400">*</span>
                        </label>

                        {isLoadingCvs ? (
                            <div className="flex items-center gap-3 p-4 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500 dark:text-slate-400">
                                <Loader2 className="w-4 h-4 animate-spin" /> {t('applicant.apply.loading_cvs')}
                            </div>
                        ) : cvList.length > 0 ? (
                            <div className="relative">
                                <select
                                    value={selectedCvId}
                                    onChange={e => setSelectedCvId(e.target.value)}
                                    className="w-full pl-4 pr-10 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-semibold text-slate-700 dark:text-slate-200 appearance-none cursor-pointer"
                                >
                                    <option value="" disabled>{t('applicant.apply.select_cv')}</option>
                                    {cvList.map(cv => (
                                        <option key={cv.id} value={cv.id}>{cv.display_name || cv.filename}{cv.is_primary ? ` (${t('contact.cv.primary')})` : ''}</option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                                    <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                                </div>
                            </div>
                        ) : (
                            <div className="p-4 border border-dashed border-rose-200 dark:border-rose-900/50 rounded-xl bg-rose-50/50 dark:bg-rose-500/10 flex flex-col items-center justify-center text-center gap-2">
                                <UploadCloud className="w-6 h-6 text-rose-400" />
                                <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{t('applicant.apply.no_cv')}</p>
                                <a href={ROUTES.APPLICANT_CV_LIBRARY} target="_blank" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                                    {t('applicant.apply.open_cv_library')}
                                </a>
                            </div>
                        )}
                        {selectedCvWarning && (
                            <p className="flex items-start gap-2 rounded-lg border border-warning-500 p-3 text-xs text-text">
                                <AlertTriangle className="h-4 w-4 shrink-0 text-warning-600 dark:text-warning-400" /> {t('contact.cv.apply_warning', { reason: selectedCvWarning })}
                            </p>
                        )}
                    </div>

                    {/* Khối 2: Thư giới thiệu (Cover Letter) */}
                    <div className="space-y-3">
                        <label className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                            <span className="flex items-center gap-2">
                                <FileText className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                                {t('applicant.apply.step_cl')}
                            </span>
                            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">{t('applicant.apply.recommended')}</span>
                        </label>
                        
                        {clList.length > 0 ? (
                            <div className="relative">
                                <select
                                    value={selectedClId}
                                    onChange={e => setSelectedClId(e.target.value)}
                                    className="w-full pl-4 pr-10 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-semibold text-slate-700 dark:text-slate-200 appearance-none cursor-pointer"
                                >
                                    <option value="">{t('applicant.apply.no_cl_option')}</option>
                                    {clList.map(cl => (
                                        <option key={cl.id} value={cl.id}>{cl.display_name || cl.filename}</option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                                    <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                                </div>
                            </div>
                        ) : (
                            <div className="p-4 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex flex-col items-center justify-center text-center gap-2">
                                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{t('applicant.apply.no_cl')}</p>
                                <a href={ROUTES.APPLICANT_CV_LIBRARY.replace('cv-library', 'cover-letters')} target="_blank" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                                    {t('applicant.apply.open_cl_library')}
                                </a>
                            </div>
                        )}
                    </div>

                    {!!questions?.length && (
                        <div className="space-y-4">
                            <p className="text-sm font-semibold text-text">{t('contact.questions.apply_title')}</p>
                            {questions.map((q, i) => (
                                <div key={q.question}>
                                    <label htmlFor={`question-${i}`} className={labelClass}>{q.question}{q.required ? '' : ` (${t('contact.questions.optional')})`}</label>
                                    {q.kind === 'yes_no' ? (
                                        <select id={`question-${i}`} value={answers[q.question] || ''} onChange={e => setAnswers(prev => ({ ...prev, [q.question]: e.target.value }))} className={inputClass}>
                                            <option value="">{t('contact.questions.choose')}</option>
                                            <option value="yes">{t('contact.questions.yes')}</option>
                                            <option value="no">{t('contact.questions.no')}</option>
                                        </select>
                                    ) : (
                                        <input id={`question-${i}`} maxLength={500} value={answers[q.question] || ''} onChange={e => setAnswers(prev => ({ ...prev, [q.question]: e.target.value }))} className={inputClass} />
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-surface p-4 text-sm text-text">
                        <input type="checkbox" checked={keepProfile} onChange={e => setKeepProfile(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-primary-600" />
                        <span>
                            <span className="block font-semibold">{t('contact.retention.apply')}</span>
                            <span className="mt-0.5 block text-xs text-text-muted">{t('contact.retention.apply_hint')}</span>
                        </span>
                    </label>

                    {/* Khối 3: Checkbox Cảnh báo */}
                    <div className="bg-amber-50/50 dark:bg-amber-500/10 p-4 rounded-xl border border-amber-200 dark:border-amber-900/30">
                        <div className="flex items-start gap-3">
                            <input
                                type="checkbox"
                                id="agree-rules"
                                checked={agreeRules}
                                onChange={(e) => setAgreeRules(e.target.checked)}
                                className="mt-1 w-4 h-4 accent-amber-600 dark:accent-amber-500 rounded cursor-pointer shrink-0"
                            />
                            <label htmlFor="agree-rules" className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed cursor-pointer select-none">
                                <strong className="text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                                    <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-500" />
                                    {t('applicant.apply.step_terms')}
                                </strong>
                                {t('applicant.apply.terms_1')}<b>{t('applicant.apply.terms_ai')}</b>{t('applicant.apply.terms_2')}<b>{t('applicant.apply.terms_scam')}</b>{t('applicant.apply.terms_3')}
                                <span className="block mt-1.5">{t('applicant.apply.terms_pool')}</span>
                            </label>
                        </div>
                    </div>

                </div>

                {/* Footer Actions */}
                <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex justify-between items-center gap-3 shrink-0">

                    {isQuotaExceeded ? (
                        <div className="flex items-center gap-2 text-error-600 dark:text-error-500 text-xs font-semibold animate-in fade-in flex-1">
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span>{t('applicant.apply.out_of_turns')} <Link href={ROUTES.APPLICANT_BILLING} onClick={onClose} className="underline hover:text-error-700 dark:hover:text-error-400">{t('applicant.apply.upgrade')}</Link></span>
                        </div>
                    ) : (
                        <div className="flex-1"></div>
                    )}

                    <div className="flex items-center gap-3 shrink-0">
                        <button
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="px-5 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors hidden sm:block"
                        >
                            {t('applicant.apply.cancel')}
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={isSubmitting || !questions || !selectedCvId || !agreeRules || isQuotaExceeded}
                            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-md disabled:shadow-none w-full sm:w-auto"
                        >
                            {isSubmitting ? (
                                <><Loader2 className="w-4 h-4 animate-spin" /> {t('applicant.apply.submitting')}</>
                            ) : (
                                <><Send className="w-4 h-4" /> {t('applicant.apply.submit')}</>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}