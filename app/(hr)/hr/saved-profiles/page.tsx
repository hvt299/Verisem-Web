'use client';

import EmptyState from '@/components/ui/EmptyState';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Bookmark, Mail, Phone, Calendar, Search, ChevronLeft, ChevronRight, Trash2, Send, Lock, ScanSearch, CheckCircle2, EyeOff, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { ROUTES } from '@/constants/routes';
import { candidateService, HuntedCandidate } from '@/features/candidate/candidate.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { useJobList } from '@/features/job/useJob';
import DoNotContactModal, { DoNotContactBadge } from '@/components/contact/DoNotContact';
import InviteModal from '@/components/contact/InviteModal';
import { btnSmall } from '@/components/ui/Dialog';
import { CardListSkeleton, PageSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';
import { useLoadState } from '@/hooks/useLoadState';

/** An unanswered invitation may be repeated after this many days (REINVITE_AFTER_DAYS in the API). */
const REINVITE_AFTER_MS = 14 * 24 * 60 * 60 * 1000;

type Translate = ReturnType<typeof useTranslation>['t'];

const formatSalary = (t: Translate, min?: number | null, max?: number | null) => {
    const m = (v: number) => t('hr.saved_profiles.salary_million', { value: Math.round(v / 1_000_000) });
    if (min && max) return `${m(min)} - ${m(max)}`;
    if (min) return t('hr.saved_profiles.salary_from', { value: m(min) });
    if (max) return t('hr.saved_profiles.salary_to', { value: m(max) });
    return t('hr.saved_profiles.negotiable');
};

/**
 * Ứng viên săn được (trước là "Hồ sơ đã lưu"): ứng viên ngoài công ty tìm qua Săn ứng viên.
 * Ứng viên của công ty (HR tải lên, đã ứng tuyển) nằm trong Kho hồ sơ, đánh dấu bằng nhãn.
 */
export default function SavedProfilesPage() {
    const { toggleSavedProfile } = useAuthStore();
    const { t, language } = useTranslation();
    const dateLocale = language === 'EN' ? 'en-US' : 'vi-VN';
    const [profiles, setProfiles] = useState<HuntedCandidate[]>([]);
    const { isLoading, setIsLoading, hasError, setHasError, attempt, retry } = useLoadState();
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 9;
    const { jobs } = useJobList();
    const [inviting, setInviting] = useState<HuntedCandidate | null>(null);
    const [labelling, setLabelling] = useState<HuntedCandidate | null>(null);
    const [now] = useState(() => Date.now());

    const invitableJobs = (profile: HuntedCandidate) => jobs.filter(job => {
        if (job.status !== 'open') return false;
        const sent = profile.invitations.find(i => i.job_id === job.id);
        return !sent || (!sent.response && now - new Date(sent.invited_at).getTime() >= REINVITE_AFTER_MS);
    });

    const loadProfiles = useCallback(() => candidateService.getHuntedCandidates()
        .then(setProfiles)
        .catch(() => setHasError(true))
        .finally(() => setIsLoading(false)), [setHasError, setIsLoading]);
    useEffect(() => { loadProfiles(); }, [loadProfiles, attempt]);

    const handleUnsave = async (applicantId: string) => {
        try {
            await candidateService.removeHuntedCandidate(applicantId);
            setProfiles(prev => prev.filter(p => p.applicant_user_id !== applicantId));
            toggleSavedProfile(applicantId);
            toast.success(t('hr.saved_profiles.unsaved'));
        } catch (error: any) {
            toast.error(error?.response?.data?.detail || t('hr.saved_profiles.unsave_error'));
        }
    };

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    if (isLoading) return <PageSkeleton filters><CardListSkeleton grid items={6} /></PageSkeleton>;
    if (hasError) return <LoadError onRetry={retry} />;

    const term = searchTerm.toLowerCase();
    const filtered = profiles.filter(p =>
        (p.full_name || '').toLowerCase().includes(term) ||
        (p.headline || '').toLowerCase().includes(term) ||
        (p.notes || '').toLowerCase().includes(term)
    );

    const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const totalPages = Math.ceil(filtered.length / pageSize);

    return (
        <div className="space-y-6 animate-in fade-in pb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-text">{t('hr.saved_profiles.title')}</h1>
                    <p className="mt-1 text-sm text-text-muted">{t('hr.saved_profiles.subtitle')}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                    <div className="bg-slate-50 dark:bg-slate-800 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2">
                        <Bookmark className="w-4 h-4 text-primary-500 dark:text-primary-400" />
                        <span className="text-primary-600 dark:text-primary-400">{profiles.length}</span> {t('hr.saved_profiles.count_unit')}
                    </div>
                    <Link href={ROUTES.HR_TALENT_DISCOVERY} className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold">
                        <ScanSearch className="w-4 h-4" /> {t('hr.saved_profiles.discover')}
                    </Link>
                </div>
            </div>

            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 w-5 h-5" />
                <input
                    type="text"
                    placeholder={t('hr.saved_profiles.search')}
                    className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-slate-700 dark:text-white text-sm font-medium focus:border-primary-500 transition-colors shadow-sm"
                    data-page-search
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {paginated.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {paginated.map(profile => {
                        const name = profile.full_name || t('hr.saved_profiles.candidate');
                        return (
                            <div key={profile.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col hover:shadow-md transition-all group h-full">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center font-bold text-xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-800">
                                            {name.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-semibold text-slate-900 dark:text-white text-base truncate flex items-center gap-1.5" title={name}>
                                                <span className="truncate">{name}</span>
                                                {profile.has_pro_badge && <span title={t('hr.saved_profiles.pro_title')} className="shrink-0 px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300 text-[11px] font-bold">PRO</span>}
                                            </h4>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{profile.headline || t('hr.saved_profiles.candidate')}</p>
                                            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
                                                <Calendar className="w-3.5 h-3.5" /> {t('hr.saved_profiles.saved_on', { date: profile.created_at ? new Date(profile.created_at).toLocaleDateString(dateLocale) : 'N/A' })}
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleUnsave(profile.applicant_user_id)}
                                        className="p-2 text-slate-500 dark:text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-colors shrink-0 -mt-1 -mr-1"
                                        title={t('hr.saved_profiles.unsave')}
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>

                                {profile.do_not_contact && <div className="mb-3 flex px-1"><DoNotContactBadge label={profile.do_not_contact} /></div>}
                                <div className="flex flex-col gap-1.5 mb-4 px-1 text-sm text-slate-600 dark:text-slate-400">
                                    {profile.has_applied || profile.contact_allowed ? (
                                        <>
                                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400"><CheckCircle2 className="w-3.5 h-3.5" /> {t(profile.has_applied ? 'hr.saved_profiles.has_applied' : 'contact.hunted.agreed')}</span>
                                            {profile.email && <span className="flex items-center gap-2 truncate" title={profile.email}><Mail className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400" /> <span className="truncate">{profile.email}</span></span>}
                                            {profile.phone && <span className="flex items-center gap-2"><Phone className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400" /> {profile.phone}</span>}
                                        </>
                                    ) : (
                                        <span className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"><Lock className="w-3.5 h-3.5" /> {t('hr.saved_profiles.contact_locked')}</span>
                                    )}
                                    {profile.shared_cv?.file_url && (
                                        <a href={profile.shared_cv.file_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-primary-600 dark:text-primary-400 hover:underline"><FileText className="w-4 h-4 shrink-0" /> {t('contact.hunted.open_cv')}</a>
                                    )}
                                    {profile.match && (
                                        <div className="space-y-1 text-xs">
                                            <p className="font-semibold">{t('contact.hunted.score', { score: Math.round(profile.match.total_score), job: profile.match.job_title || t('hr.saved_profiles.campaign') })}</p>
                                            {profile.match.matched_skills.length > 0 && <p>{t('contact.hunted.matched', { skills: profile.match.matched_skills.join(', ') })}</p>}
                                            {profile.match.missing_skills.length > 0 && <p>{t('contact.hunted.missing', { skills: profile.match.missing_skills.join(', ') })}</p>}
                                        </div>
                                    )}
                                    {!profile.is_searchable && (
                                        <span className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400"><EyeOff className="w-3.5 h-3.5" /> {t('hr.saved_profiles.not_searchable')}</span>
                                    )}
                                    <span className="text-xs">{t('hr.saved_profiles.expected_salary')} <b>{formatSalary(t, profile.expected_salary_min, profile.expected_salary_max)}</b></span>
                                </div>

                                <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
                                    {profile.invitations.length > 0 ? (
                                        <div className="space-y-1">
                                            {profile.invitations.map(inv => (
                                                <div key={inv.job_id} className="text-xs text-slate-500 dark:text-slate-400">
                                                <div className="flex items-center gap-2">
                                                    <Send className="w-3.5 h-3.5 text-primary-500 dark:text-primary-400 shrink-0" />
                                                    <span className="truncate">{t('hr.saved_profiles.invited', { job: inv.job_title || t('hr.saved_profiles.campaign') })}</span>
                                                    <span className="text-slate-500 dark:text-slate-400 shrink-0">{new Date(inv.invited_at).toLocaleDateString(dateLocale)}</span>
                                                </div>
                                                <p className="pl-5.5 font-semibold text-text">{t(`contact.hunted.${inv.response?.status || 'no_answer'}`)}</p>
                                                {inv.message && <p className="wrap-break-word pl-5.5">{t('contact.hunted.message', { text: inv.message })}</p>}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="italic text-slate-500 dark:text-slate-400 text-sm">{t('hr.saved_profiles.not_invited')}</p>
                                    )}
                                    <div className="mt-3 flex flex-wrap gap-2">
                                    {profile.is_searchable && (
                                        <button type="button" onClick={() => invitableJobs(profile).length ? setInviting(profile) : toast.error(t('contact.hunted.none_left'))} className={btnSmall}>
                                            <Send className="h-3.5 w-3.5" /> {t('contact.hunted.invite')}
                                        </button>
                                    )}
                                    {(profile.is_searchable || profile.has_applied || profile.do_not_contact) && (
                                        <button type="button" onClick={() => setLabelling(profile)} className={btnSmall}>{t(profile.do_not_contact ? 'contact.dnc.view' : 'contact.dnc.mark')}</button>
                                    )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <EmptyState art="people" title={profiles.length === 0 ? t('hr.saved_profiles.empty') : t('hr.saved_profiles.no_match')} />
            )}

            {inviting && (
                <InviteModal applicantId={inviting.applicant_user_id} name={inviting.full_name} jobs={invitableJobs(inviting)} label={inviting.do_not_contact} onClose={() => setInviting(null)}
                    onInvited={() => { setInviting(null); loadProfiles(); }} />
            )}

            {labelling && (
                <DoNotContactModal person={{ applicant_user_id: labelling.applicant_user_id }} name={labelling.full_name} label={labelling.do_not_contact}
                    onClose={() => setLabelling(null)} onChanged={() => { setLabelling(null); loadProfiles(); }} />
            )}

            {totalPages > 1 && (
                <div className="flex items-center justify-between pt-8 border-t border-slate-200 dark:border-slate-800 mt-8">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {t('hr.saved_profiles.range', { from: (currentPage - 1) * pageSize + 1, to: Math.min(currentPage * pageSize, filtered.length), total: filtered.length })}
                    </p>
                    <div className="flex items-center gap-2">
                        <button aria-label={t('common.a11y.prev')} onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-sm">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button aria-label={t('common.a11y.next')} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-sm">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
