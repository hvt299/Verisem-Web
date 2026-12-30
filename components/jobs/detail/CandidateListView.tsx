'use client';

import ApplicationBadges from './ApplicationBadges';
import ScreeningAnswers from '@/components/candidates/ScreeningAnswers';
import { Mail, AlertTriangle, MailOpen, Eye, FileText, Trash2, CalendarClock, ScrollText, MessageSquare, History, Download, HandCoins, UserCheck } from 'lucide-react';
import { ApplicationStatus, UserRole } from '@/types';
import { APPLICATION_STATUS_CONFIG, nextStatuses } from "@/constants/application.constants";
import { useAuthStore } from '@/store/useAuthStore';
import { getPenaltyReasons, getScoreTheme, hasRiskWarning } from '@/utils/score';
import { useSubscriptionPlans } from '@/hooks/useSubscriptionPlans';
import { getTierBadgeConfig } from '@/utils/tier-colors';
import { useTranslation } from '@/store/useLanguageStore';

interface CandidateListViewProps {
    candidates: any[];
    expandedInsights: Record<string, boolean>;
    isGeneratingInterview: string | null;
    onStatusChange: (id: string, status: string, cv: any) => void;
    onOpenRounds: (cv: any) => void;
    onToggleView: (cv: any) => void;
    onViewCV: (cv: any) => void;
    onViewLetter: (cv: any) => void;
    onAddNote: (id: string) => void;
    onRemoveFromJob: (id: string, filename: string) => void;
    onToggleInsightExpand: (id: string) => void;
    onViewSkills: (cv: any) => void;
    onGenerateQuestions: (cv: any) => void;
    selectedIds: string[];
    onToggleSelected: (id: string) => void;
    onOpenMessages: (cv: any) => void;
    onOpenHistory: (cv: any) => void;
    onEditOffer: (cv: any) => void;
    /** An offer that waits for approval or was returned. */
    onOpenOffer: (cv: any) => void;
    onOnboarding: (cv: any) => void;
    onDownloadCV: (cv: any) => void;
}

const WAITING_WARNING_DAYS = 7;
const iconButton = 'relative rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-sunken hover:text-text';

export default function CandidateListView({ candidates, expandedInsights, isGeneratingInterview, onStatusChange, onToggleView, onViewCV, onViewLetter, onAddNote, onRemoveFromJob, onToggleInsightExpand, onViewSkills, onGenerateQuestions, onOpenRounds, selectedIds, onToggleSelected, onOpenMessages, onOpenHistory, onEditOffer, onOpenOffer, onOnboarding, onDownloadCV }: CandidateListViewProps) {
    const { t, language } = useTranslation();
    const isOwner = useAuthStore(s => s.user?.role) === UserRole.HR_OWNER;
    const { data: plansRes } = useSubscriptionPlans('hr');
    const unlockInterviewPlan = plansRes?.data?.find((p: any) => p.tier_level >= 2);
    const unlockInterviewPlanName = unlockInterviewPlan?.name || 'Pro';
    const badgeConfig = getTierBadgeConfig(unlockInterviewPlan?.tier_level || 2);

    return (
        <ul className="divide-y divide-border rounded-xl border border-border bg-surface animate-in fade-in">
            {candidates.map((cv) => {
                const snapshot = cv.cv_snapshot || {};
                const cInfo = snapshot.candidate_info || {};
                const score = cv.ai_score?.total_score || 0;
                const breakdown = cv.ai_score?.score_breakdown || {};
                const notes = cv.notes || [];
                const isViewed = cv.is_viewed;
                const filename = snapshot.filename || cv.filename || t('hr.candidate_list.unnamed_cv');
                const name = cv.candidate_name || filename;
                const offer = cv.status === ApplicationStatus.OFFERED ? cv.offer_detail : null;

                const aiSentences = cv.ai_score?.top_contributing_sentences || [];
                const isExpanded = expandedInsights[cv.id];
                const theme = getScoreTheme(score);
                const parts = [
                    { label: t('hr.candidate_list.skills'), value: breakdown.skills_score },
                    { label: t('hr.candidate_list.experience'), value: breakdown.experience_score },
                    { label: t('hr.candidate_list.education'), value: breakdown.education_score },
                    { label: t('hr.candidate_list.semantic'), value: breakdown.nlp_score },
                ];
                const appliedOn = new Date(cv.applied_at?.$date || cv.applied_at || Date.now()).toLocaleDateString(language === 'EN' ? 'en-US' : 'vi-VN');

                return (
                    <li key={cv.id} className="grid gap-x-5 gap-y-3 px-4 py-4 transition-colors hover:bg-surface-hover sm:px-5 lg:grid-cols-[auto_auto_minmax(0,1fr)_auto]">
                        <input type="checkbox" className="mt-1 hidden h-4 w-4 accent-primary-600 lg:block" checked={selectedIds.includes(cv.id)} onChange={() => onToggleSelected(cv.id)} aria-label={t('contact.bulk.select_one', { name })} />

                        <div className="flex items-baseline gap-2 lg:w-16 lg:flex-col lg:items-start lg:gap-1">
                            <input type="checkbox" className="h-4 w-4 self-center accent-primary-600 lg:hidden" checked={selectedIds.includes(cv.id)} onChange={() => onToggleSelected(cv.id)} aria-label={t('contact.bulk.select_one', { name })} />
                            <span className="text-[26px] font-semibold leading-none tabular-nums text-text">{score.toFixed(0)}<span className="text-sm font-medium text-text-subtle">%</span></span>
                            <span className={`whitespace-nowrap rounded px-1.5 py-0.5 text-[11px] font-medium ${theme.badge}`}>{theme.label}</span>
                        </div>

                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium">
                                <h3 className={`text-[15px] text-text ${isViewed ? 'font-medium' : 'font-semibold'}`} title={filename}>{name}</h3>
                                {!isViewed && <span className="rounded bg-primary-50 px-1.5 py-0.5 text-[11px] text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">{t('hr.candidate_list.not_viewed')}</span>}
                                {(cv.waiting_days ?? 0) >= WAITING_WARNING_DAYS && <span className="rounded border border-warning-500 px-1.5 py-0.5 text-warning-700 dark:text-warning-400">{t('contact.waiting.badge', { days: cv.waiting_days })}</span>}
                                {offer && <span className={`rounded border border-border px-1.5 py-0.5 ${offer.response === 'accepted' ? 'text-success-600' : offer.response === 'declined' ? 'text-error-600' : 'text-text-muted'}`}>{t(`contact.offer.badge_${offer.response || 'waiting'}`)}</span>}
                                <ApplicationBadges cv={cv} onOpenOffer={onOpenOffer} />
                            </div>

                            <p className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[13px] text-text-muted">
                                {cInfo.email && <a href={`mailto:${cInfo.email}`} className="max-w-full truncate hover:text-primary-600 hover:underline dark:hover:text-primary-400">{cInfo.email}</a>}
                                {cInfo.phone && <a href={`tel:${cInfo.phone}`} className="hover:text-primary-600 hover:underline dark:hover:text-primary-400">{cInfo.phone}</a>}
                                <span>{t('hr.candidate_list.applied_on', { date: appliedOn })}</span>
                            </p>

                            <dl className="mt-3 grid max-w-2xl grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-4">
                                {parts.map(part => (
                                    <div key={part.label}>
                                        <div className="flex justify-between gap-2 text-xs"><dt className="text-text-muted">{part.label}</dt><dd className="font-semibold tabular-nums text-text">{(part.value || 0).toFixed(0)}</dd></div>
                                        <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface-sunken"><div className="h-full rounded-full bg-primary-500 dark:bg-primary-400" style={{ width: `${Math.min(100, part.value || 0)}%` }} /></div>
                                    </div>
                                ))}
                            </dl>

                            {aiSentences.length > 0 && (
                                <div className="mt-3 border-l-[3px] border-mark pl-3 text-[13px] leading-6 text-text-muted dark:border-mark/70">
                                    {aiSentences.slice(0, isExpanded ? undefined : 2).map((sentence: string, idx: number) => <p key={idx} className={isExpanded ? '' : 'line-clamp-1'}>{sentence}</p>)}
                                    {aiSentences.length > 2 && (
                                        <button onClick={() => onToggleInsightExpand(cv.id)} aria-expanded={!!isExpanded} className="text-xs font-medium text-primary-600 underline-offset-2 hover:underline dark:text-primary-400">
                                            {isExpanded ? t('hr.candidate_list.collapse') : t('hr.candidate_list.expand')}
                                        </button>
                                    )}
                                </div>
                            )}

                            {hasRiskWarning(cInfo, breakdown) && (
                                <div className="mt-3 flex items-start gap-2 rounded-lg bg-error-50 px-3 py-2 dark:bg-error-900/20">
                                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-error-600 dark:text-error-400" />
                                    <p className="text-xs leading-5 text-error-700 dark:text-error-300">
                                        <strong className="block font-semibold">{t('hr.candidate_list.risk_warning', { points: breakdown.penalty_score || 0 })}</strong>
                                        {getPenaltyReasons(cInfo, breakdown, cv.ai_score)}
                                        {snapshot.warning_reply?.text && <span className="mt-1 block text-text">{t('contact.warning.candidate_says', { text: snapshot.warning_reply.text })}</span>}
                                    </p>
                                </div>
                            )}

                            {cv.screening_answers?.length > 0 && <div className="mt-3"><ScreeningAnswers answers={cv.screening_answers} /></div>}

                            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] font-medium text-primary-600 dark:text-primary-400">
                                <button onClick={() => onViewSkills(cv)} className="underline-offset-4 hover:underline">{t('hr.candidate_list.details')}</button>
                                <button onClick={() => onGenerateQuestions(cv)} disabled={isGeneratingInterview === cv.id} className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline disabled:opacity-50">
                                    {isGeneratingInterview === cv.id && <span className="h-3 w-3 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />}
                                    {isGeneratingInterview === cv.id ? t('hr.candidate_list.analyzing') : cv.ai_interview_questions ? t('hr.candidate_list.view_questions') : t('hr.candidate_list.generate_questions')}
                                </button>
                                <span className={`rounded border px-1.5 text-[11px] font-medium ${badgeConfig.bg} ${badgeConfig.text} ${badgeConfig.border}`}>{unlockInterviewPlanName.replace('HR ', '')}</span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 lg:w-44">
                            <select aria-label={t('hr.candidate_list.status')} className={`h-9 w-full cursor-pointer rounded-lg px-3 text-[13px] font-semibold outline-none ${APPLICATION_STATUS_CONFIG[cv.status as ApplicationStatus]?.color || 'bg-slate-100 text-slate-700'}`} value={cv.status || ApplicationStatus.NEW} onChange={(e) => onStatusChange(cv.id, e.target.value, cv)}>
                                {Object.values(APPLICATION_STATUS_CONFIG).filter(s => s.id === (cv.status || ApplicationStatus.NEW) || nextStatuses(cv.status, isOwner).includes(s.id)).map(s => <option key={s.id} value={s.id}>{t(`common.application_status.${s.id}`, undefined, s.label)}</option>)}
                            </select>
                            <div className="-mx-1.5 flex flex-wrap items-center">
                            <button onClick={() => onToggleView(cv)} className={`${iconButton} ${isViewed ? '' : 'text-primary-600 dark:text-primary-400'}`} title={isViewed ? t('hr.candidate_list.mark_unread') : t('hr.candidate_list.mark_read')} aria-label={isViewed ? t('hr.candidate_list.mark_unread') : t('hr.candidate_list.mark_read')}>
                                {isViewed ? <MailOpen className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
                            </button>
                            {(cv.applicant_user_id) && (
                                <button onClick={() => onOpenMessages(cv)} className={iconButton} title={t('contact.messages.title')} aria-label={t('contact.messages.title')}>
                                    <MessageSquare className="w-4 h-4" />
                                    {cv.unread_messages > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-error-600 px-1 text-[11px] font-semibold text-white">{cv.unread_messages}</span>}
                                </button>
                            )}
                            {cv.status === ApplicationStatus.OFFERED && (
                                <button onClick={() => onEditOffer(cv)} className={iconButton} title={t('contact.offer.edit_title')} aria-label={t('contact.offer.edit_title')}>
                                    <HandCoins className="w-4 h-4" />
                                </button>
                            )}
                            {cv.status === ApplicationStatus.HIRED && (
                                <button onClick={() => onOnboarding(cv)} className={iconButton} title={t('contact.onboarding.title')} aria-label={t('contact.onboarding.title')}>
                                    <UserCheck className="w-4 h-4" />
                                </button>
                            )}
                            <button onClick={() => onOpenHistory(cv)} className={iconButton} title={t('contact.history.title')} aria-label={t('contact.history.title')}>
                                <History className="w-4 h-4" />
                            </button>
                            <button onClick={() => onDownloadCV(cv)} className={iconButton} title={t('contact.download.one_cv')} aria-label={t('contact.download.one_cv')}>
                                <Download className="w-4 h-4" />
                            </button>
                            <button onClick={() => onViewCV(cv)} className={iconButton} title={t('hr.candidate_list.open_cv')} aria-label={t('hr.candidate_list.open_cv')}>
                                <Eye className="w-4 h-4" />
                            </button>
                            {cv.cover_letter && (
                                <button onClick={() => onViewLetter(cv)} className={iconButton} title={t('hr.candidate_list.open_letter')} aria-label={t('hr.candidate_list.open_letter')}>
                                    <ScrollText className="w-4 h-4" />
                                </button>
                            )}
                            <button onClick={() => onOpenRounds(cv)} className={iconButton} title={t('hr.candidate_list.interviews')} aria-label={t('hr.candidate_list.interviews')}>
                                <CalendarClock className="w-4 h-4" />
                            </button>
                            <button onClick={() => onAddNote(cv.id)} className={iconButton} title={t('hr.candidate_list.notes')} aria-label={t('hr.candidate_list.notes')}>
                                <FileText className="w-4 h-4" />
                                {notes.length > 0 && <span className="absolute top-0 right-0 w-2 h-2 bg-warning-500 rounded-full"></span>}
                            </button>
                            {/* Someone who applied themselves is rejected, not removed */}
                            {cv.source !== 'applicant_apply' && !cv.applicant_user_id && (
                                <button onClick={() => onRemoveFromJob(cv.id, filename)} className={iconButton} title={t('hr.candidate_list.remove')} aria-label={t('hr.candidate_list.remove')}>
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            )}
                            </div>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}