'use client';

import ScreeningAnswers from '@/components/candidates/ScreeningAnswers';
import { X, Download, Mail, Phone, Briefcase, Award, Calendar, Lightbulb, AlertTriangle } from 'lucide-react';
import { ApplicationStatus, UserRole } from '@/types';
import { useAuthStore } from '@/store/useAuthStore';
import { APPLICATION_STATUS_CONFIG, nextStatuses } from '@/constants/application.constants';
import { getScoreTheme, getSubScoreClass, getPenaltyReasons, hasRiskWarning } from '@/utils/score';
import { useTranslation } from '@/store/useLanguageStore';
import { Skeleton } from '@/components/ui/Skeleton';

interface DocumentViewerProps {
    url: string;
    filename?: string;
    candidate?: any;
    jobTitle?: string;
    onClose: () => void;
    onStatusChange?: (status: string) => void;
}

export default function DocumentViewer({ url, filename, candidate, jobTitle, onClose, onStatusChange }: DocumentViewerProps) {
    const { t, language } = useTranslation();
    const isOwner = useAuthStore(s => s.user?.role) === UserRole.HR_OWNER;
    const displayName = filename || t('applicant.viewer.document');
    // Private files come as {BACKEND_URL}/api/v1/files/view?token=...&ext=pdf links (SEC-06).
    // PDFs are shown by the browser's own viewer: the Google Docs viewer fetches the file from
    // Google's servers, which cannot reach a local backend and should not receive CV links anyway.
    // Word files cannot be rendered by the browser, so they still go through the Google viewer.
    const fileExt = (() => {
        try {
            const u = new URL(url, typeof window === 'undefined' ? 'http://localhost' : window.location.href);
            const hint = u.searchParams.get('ext');
            if (hint) return hint.toLowerCase();
            const fromPath = u.pathname.split('.').pop() || '';
            if (/^(pdf|docx?)$/i.test(fromPath)) return fromPath.toLowerCase();
        } catch { /* fall through */ }
        return (filename?.split('.').pop() || '').toLowerCase();
    })();
    const isWord = fileExt === 'doc' || fileExt === 'docx';
    const viewerUrl = isWord
        ? `https://docs.google.com/gview?url=${encodeURIComponent(`${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`)}&embedded=true`
        : url;

    const cInfo = candidate?.cv_snapshot?.candidate_info || candidate?.candidate_info || {};
    const score = candidate?.ai_score?.total_score || 0;

    const appliedDate = candidate?.applied_at?.$date || candidate?.applied_at;
    const formattedDate = appliedDate ? new Date(appliedDate).toLocaleDateString(language === 'EN' ? 'en-US' : 'vi-VN') : t('applicant.common.unknown');

    return (
        <div className="fixed inset-0 z-250 flex bg-slate-900 dark:bg-black/90 p-4 sm:p-6 gap-4 animate-in fade-in duration-200">

            {/* CỘT TRÁI: IFRAME HIỂN THỊ CV */}
            <div className="flex-1 flex flex-col bg-slate-100 dark:bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700">
                {/* Header của iFrame */}
                <div className="flex items-center justify-between bg-slate-800 p-3 sm:p-4 border-b border-slate-700 shrink-0">
                    <div className="flex items-center gap-3">
                        <div>
                            <h3 className="font-semibold text-white text-sm sm:text-base line-clamp-1">{displayName}</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t('applicant.viewer.preview')}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-xl transition-colors"
                            title={t('applicant.viewer.open_original')}
                        >
                            <Download className="w-4 h-4" /> <span className="hidden sm:inline">{t('applicant.viewer.download')}</span>
                        </a>

                        {/* Nếu không có ai_score (Tức là Applicant đang xem), nút X sẽ hiện ở đây */}
                        <button
                            onClick={onClose}
                            className={`p-2 bg-slate-700 hover:bg-rose-500 text-slate-300 hover:text-white rounded-xl transition-colors ${candidate?.ai_score ? 'xl:hidden' : ''}`}
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* iFrame Container */}
                <div className="flex-1 w-full relative">
                    <div className="absolute inset-0 flex flex-col items-center justify-center -z-10 bg-slate-100 dark:bg-slate-900">
                        <div aria-hidden="true" className="mb-4 w-full max-w-md space-y-4 px-6">{[0, 1, 2].map(i => <div key={i} className="space-y-2.5"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-3.5" /><Skeleton className="h-3.5 w-4/5" /></div>)}</div>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('applicant.viewer.loading')}</p>
                    </div>
                    <iframe
                        src={viewerUrl}
                        className="w-full h-full border-none relative z-10 bg-white"
                        title="Document Preview"
                    />
                </div>
            </div>

            {/* CỘT PHẢI: THÔNG TIN ỨNG VIÊN (Dành cho HR / Dashboard) */}
            {candidate?.ai_score && (
                <div className="hidden xl:flex w-100 shrink-0 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 flex-col overflow-hidden">

                    {/* Close Button cho Cột Phải */}
                    <div className="flex justify-end p-4 pb-0">
                        <button onClick={onClose} className="p-2 text-slate-500 dark:text-slate-400 hover:text-error-500 hover:bg-error-50 dark:hover:bg-error-900/20 rounded-xl transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="p-6 overflow-y-auto flex-1 space-y-6 custom-scrollbar">
                        {/* 1. Header Profile */}
                        <div className="flex items-start gap-4">
                            <div className="w-16 h-16 rounded-2xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-800 flex items-center justify-center font-bold text-2xl shrink-0">
                                {displayName.charAt(0).toUpperCase()}
                            </div>
                            <div className="pt-1">
                                <h2 className="text-lg font-bold text-slate-800 dark:text-white leading-tight mb-1">{candidate.candidate_name || cInfo.full_name || displayName}</h2>
                                <div className="space-y-1.5 mt-2 text-sm font-medium text-slate-600 dark:text-slate-400">
                                    {cInfo.email && <div className="flex items-center gap-2 truncate"><Mail className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400" /> {cInfo.email}</div>}
                                    {cInfo.phone && <div className="flex items-center gap-2 truncate"><Phone className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400" /> {cInfo.phone}</div>}
                                </div>
                            </div>
                        </div>

                        <div className="h-px bg-slate-100 dark:bg-slate-800 w-full"></div>

                        {/* 2. Campaign Info */}
                        <div className="space-y-3">
                            <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400">{t('applicant.viewer.campaign')}</h4>
                            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                                    <Briefcase className="w-4 h-4 text-primary-500 dark:text-primary-400" /> {jobTitle || t('applicant.viewer.general_campaign')}
                                </div>
                                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                                    <Calendar className="w-4 h-4" /> {t('applicant.viewer.applied_on', { date: formattedDate })}
                                </div>
                            </div>
                        </div>

                        {/* 3. ĐÁNH GIÁ AI & 4 THÔNG SỐ */}
                        <div className="space-y-3">
                            <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                <Award className="w-4 h-4 text-amber-500 dark:text-amber-400" /> {t('applicant.viewer.ai_analysis')}
                            </h4>
                            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-5">

                                {/* Tổng điểm đồng bộ */}
                                {(() => {
                                    const theme = getScoreTheme(score);
                                    return (
                                        <div className="flex items-center gap-4">
                                            <div className="relative w-14 h-14">
                                                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 48 48">
                                                    <circle cx="24" cy="24" r="20" className={`stroke-current ${theme.bg}`} strokeWidth="4" fill="transparent" />
                                                    <circle
                                                        cx="24" cy="24" r="20"
                                                        className={`stroke-current ${theme.ring}`}
                                                        strokeWidth="4" fill="transparent"
                                                        strokeDasharray={2 * Math.PI * 20}
                                                        strokeDashoffset={(2 * Math.PI * 20) - (score / 100) * (2 * Math.PI * 20)}
                                                        strokeLinecap="round"
                                                    />
                                                </svg>
                                                <div className="absolute inset-0 flex items-center justify-center font-bold text-sm text-slate-700 dark:text-white">
                                                    {score.toFixed(0)}
                                                </div>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className={`font-bold text-base ${theme.ring}`}>
                                                    {theme.label}
                                                </span>
                                                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5">{t('applicant.viewer.jd_fit')}</span>
                                            </div>
                                        </div>
                                    );
                                })()}

                                {/* 4 Thông số con */}
                                {(() => {
                                    const breakdown = candidate.ai_score.score_breakdown || {};
                                    return (
                                        <div className="grid grid-cols-2 gap-2.5 text-[11px] font-semibold">
                                            <span className={`px-3 py-2 rounded-xl flex justify-between items-center ${getSubScoreClass(breakdown.skills_score || 0)}`}>
                                                {t('applicant.viewer.skills')} <span className="text-sm">{breakdown.skills_score?.toFixed(0)}</span>
                                            </span>
                                            <span className={`px-3 py-2 rounded-xl flex justify-between items-center ${getSubScoreClass(breakdown.nlp_score || 0)}`}>
                                                {t('applicant.viewer.semantic')} <span className="text-sm">{breakdown.nlp_score?.toFixed(0)}</span>
                                            </span>
                                            <span className={`px-3 py-2 rounded-xl flex justify-between items-center ${getSubScoreClass(breakdown.experience_score || 0)}`}>
                                                {t('applicant.viewer.experience')} <span className="text-sm">{breakdown.experience_score?.toFixed(0)}</span>
                                            </span>
                                            <span className={`px-3 py-2 rounded-xl flex justify-between items-center ${getSubScoreClass(breakdown.education_score || 0)}`}>
                                                {t('applicant.viewer.education')} <span className="text-sm">{breakdown.education_score?.toFixed(0)}</span>
                                            </span>
                                        </div>
                                    );
                                })()}

                                {/* Cảnh báo Phạt (Động) */}
                                {hasRiskWarning(cInfo, candidate.ai_score.score_breakdown) && (
                                    <div className="bg-error-50 dark:bg-error-900/20 p-3.5 rounded-xl border border-error-200 dark:border-error-800/50 flex items-start gap-2.5">
                                        <AlertTriangle className="w-5 h-5 text-error-500 dark:text-error-400 shrink-0" />
                                        <div className="text-xs text-error-700 dark:text-error-400 leading-relaxed font-medium">
                                            <strong className="block font-bold mb-1">{t('applicant.self_score.risk_warning', { points: candidate.ai_score.score_breakdown?.penalty_score })}</strong>
                                            {getPenaltyReasons(cInfo, candidate.ai_score.score_breakdown, candidate.ai_score)}
                                            {candidate.cv_snapshot?.warning_reply?.text && <span className="mt-1.5 block text-text">{t('contact.warning.candidate_says', { text: candidate.cv_snapshot.warning_reply.text })}</span>}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <ScreeningAnswers answers={candidate?.screening_answers} />

                        {/* 4. CV INSIGHTS */}
                        {candidate?.ai_score?.top_contributing_sentences && candidate.ai_score.top_contributing_sentences.length > 0 && (
                            <div className="space-y-3">
                                <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                    <Lightbulb className="w-4 h-4 text-warning-500 dark:text-warning-400" /> {t('applicant.viewer.highlights')}
                                    <span className="px-1.5 py-0.5 rounded-sm text-[11px] font-bold text-white shadow-sm ml-1 bg-amber-600">Pro</span>
                                </h4>
                                <div className="bg-warning-50/50 dark:bg-slate-800/50 p-5 rounded-2xl border border-warning-100 dark:border-slate-800">
                                    <ul className="list-disc pl-4 space-y-2.5 text-xs font-medium text-slate-600 dark:text-slate-400 italic leading-relaxed">
                                        {candidate.ai_score.top_contributing_sentences.map((sentence: string, idx: number) => (
                                            <li key={idx}>{sentence}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        )}

                        <div className="h-px bg-slate-100 dark:bg-slate-800 w-full"></div>

                        {/* 5. Trạng thái ứng viên */}
                        {onStatusChange && (
                            <div className="space-y-3">
                                <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400">{t('applicant.viewer.update_status')}</h4>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">{t('applicant.viewer.update_status_hint')}</p>
                                <select
                                    className="w-full text-sm font-semibold px-4 py-3 rounded-xl outline-none cursor-pointer border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all appearance-none"
                                    value={candidate?.status || ApplicationStatus.NEW}
                                    onChange={(e) => onStatusChange(e.target.value)}
                                >
                                    {Object.values(APPLICATION_STATUS_CONFIG).filter(s => s.id === (candidate?.status || ApplicationStatus.NEW) || nextStatuses(candidate?.status, isOwner).includes(s.id)).map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                                </select>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}