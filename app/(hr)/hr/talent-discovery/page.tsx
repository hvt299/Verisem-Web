'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Search, Sparkles, RefreshCw, Bookmark, BookmarkCheck, Send, MapPin, Briefcase, GraduationCap, CheckCircle2, XCircle, Lock, Info } from 'lucide-react';

import { useJobList } from '@/features/job/useJob';
import { candidateService, DiscoveredCandidate, DiscoveryResult } from '@/features/candidate/candidate.service';
import { useCredits } from '@/hooks/useCredits';
import { useAuthStore } from '@/store/useAuthStore';
import { ROUTES } from '@/constants/routes';
import { DoNotContactBadge } from '@/components/contact/DoNotContact';
import InviteModal from '@/components/contact/InviteModal';
import { useTranslation } from '@/store/useLanguageStore';

const DISCOVERY_COST = 5;

const apiDetail = (error: unknown): string | undefined => {
    const detail = (error as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
    return typeof detail === 'string' ? detail : undefined;
};
const apiStatus = (error: unknown): number | undefined =>
    (error as { response?: { status?: number } })?.response?.status;

const formatSalary = (min?: number | null, max?: number | null) => {
    const m = (v: number) => `${Math.round(v / 1_000_000)}tr`;
    if (min && max) return `${m(min)} - ${m(max)}`;
    if (min) return `từ ${m(min)}`;
    if (max) return `đến ${m(max)}`;
    return 'Thỏa thuận';
};

/**
 * Săn ứng viên (P3 nhóm 3): chọn một chiến dịch, quét các ứng viên bật "Cho nhà tuyển dụng tìm thấy tôi"
 * và chấm điểm bằng cùng engine với đơn ứng tuyển. Kết quả không có email/SĐT.
 */
export default function TalentDiscoveryPage() {
    const { t } = useTranslation();
    const { jobs, isLoading: jobsLoading } = useJobList();
    const { checkCredits, invalidateCredits } = useCredits();
    const { savedProfileIds, toggleSavedProfile } = useAuthStore();

    const openJobs = useMemo(() => jobs.filter(j => j.status === 'open'), [jobs]);
    const [jobId, setJobId] = useState('');
    const [result, setResult] = useState<DiscoveryResult | null>(null);
    const [isRunning, setIsRunning] = useState(false);
    const [isLoadingLast, setIsLoadingLast] = useState(false);
    const [locked, setLocked] = useState(false);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [inviting, setInviting] = useState<DiscoveredCandidate | null>(null);

    useEffect(() => {
        if (!jobId && openJobs.length > 0) setJobId(openJobs[0].id);
    }, [openJobs, jobId]);

    // Mở trang / đổi job: lấy kết quả lần trước nếu còn hạn (không trừ credit)
    useEffect(() => {
        if (!jobId) return;
        let cancelled = false;
        setIsLoadingLast(true);
        setResult(null);
        candidateService.getLastDiscovery(jobId)
            .then(res => { if (!cancelled) { setResult(res.results ? res : null); setLocked(false); } })
            .catch(err => { if (!cancelled && apiStatus(err) === 403) setLocked(true); })
            .finally(() => { if (!cancelled) setIsLoadingLast(false); });
        return () => { cancelled = true; };
    }, [jobId]);

    const run = async (refresh: boolean) => {
        if (!jobId) return;
        if (refresh || !result) {
            if (!checkCredits(DISCOVERY_COST, 'Săn ứng viên')) return;
        }
        setIsRunning(true);
        try {
            const res = await candidateService.discoverTalents(jobId, refresh);
            setResult(res);
            if (res.charged) {
                invalidateCredits();
                toast.success(`Đã quét ${res.total_scanned ?? 0} hồ sơ (-${res.charged} Credit)`);
            }
        } catch (error) {
            if (apiStatus(error) === 403 && /gói cước/i.test(apiDetail(error) || '')) setLocked(true);
            toast.error(apiDetail(error) || 'Không chạy được Săn ứng viên');
        } finally {
            setIsRunning(false);
        }
    };

    const updateRow = (id: string, patch: Partial<DiscoveredCandidate>) => {
        setResult(prev => prev && prev.results
            ? { ...prev, results: prev.results.map(r => r.applicant_user_id === id ? { ...r, ...patch } : r) }
            : prev);
    };

    const save = async (row: DiscoveredCandidate) => {
        setBusyId(row.applicant_user_id);
        try {
            if (row.is_saved) {
                await candidateService.removeHuntedCandidate(row.applicant_user_id);
                toast.success('Đã bỏ lưu');
            } else {
                await candidateService.saveHuntedCandidate(row.applicant_user_id, jobId);
                toast.success('Đã lưu vào Ứng viên săn được');
            }
            if (savedProfileIds.includes(row.applicant_user_id) === row.is_saved) toggleSavedProfile(row.applicant_user_id);
            updateRow(row.applicant_user_id, { is_saved: !row.is_saved });
        } catch (error) {
            toast.error(apiDetail(error) || 'Có lỗi xảy ra');
        } finally {
            setBusyId(null);
        }
    };

    const onInvited = (row: DiscoveredCandidate) => {
        if (!row.is_saved && !savedProfileIds.includes(row.applicant_user_id)) toggleSavedProfile(row.applicant_user_id);
        updateRow(row.applicant_user_id, { invited: true, is_saved: true });
        setInviting(null);
    };

    const rows = result?.results || [];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-8">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex-1">
                    <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
                        <Sparkles className="w-6 h-6 text-primary-500" /> Săn ứng viên
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Tìm ứng viên đang mở hồ sơ cho nhà tuyển dụng, chấm điểm theo yêu cầu của chiến dịch. Email và số điện thoại chỉ hiện khi ứng viên nộp hồ sơ hoặc đồng ý cho liên hệ.
                    </p>
                </div>
                <Link href={ROUTES.HR_SAVED_PROFILES} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
                    <Bookmark className="w-4 h-4" /> Ứng viên săn được
                </Link>
            </div>

            {locked ? (
                <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700">
                    <Lock className="w-10 h-10 mx-auto text-slate-400 mb-3" />
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Tính năng của gói Growth trở lên</h3>
                    <p className="text-sm text-slate-500 mb-5">Nâng cấp gói của công ty để dùng Săn ứng viên ({DISCOVERY_COST} Credit / lần quét).</p>
                    <Link href={ROUTES.HR_BILLING} className="inline-flex px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-bold">Xem gói cước</Link>
                </div>
            ) : (
                <>
                    <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
                        <select
                            value={jobId}
                            onChange={(e) => setJobId(e.target.value)}
                            disabled={jobsLoading || openJobs.length === 0}
                            className="flex-1 px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 outline-none focus:border-primary-500 shadow-sm"
                        >
                            {openJobs.length === 0 && <option value="">{jobsLoading ? 'Đang tải chiến dịch...' : 'Chưa có chiến dịch đang mở được giao cho bạn'}</option>}
                            {openJobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
                        </select>
                        {result ? (
                            <button onClick={() => run(true)} disabled={isRunning || !jobId}
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-primary-200 dark:border-primary-800 text-primary-600 dark:text-primary-400 text-sm font-bold hover:bg-primary-50 dark:hover:bg-primary-900/20 disabled:opacity-50">
                                <RefreshCw className={`w-4 h-4 ${isRunning ? 'animate-spin' : ''}`} /> Quét lại ({DISCOVERY_COST} Credit)
                            </button>
                        ) : (
                            <button onClick={() => run(false)} disabled={isRunning || !jobId || isLoadingLast}
                                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-primary-500/20 disabled:opacity-50">
                                <Search className="w-4 h-4" /> {isRunning ? 'Đang quét...' : `Tìm ứng viên (${DISCOVERY_COST} Credit)`}
                            </button>
                        )}
                    </div>

                    {result?.generated_at && (
                        <p className="text-xs text-slate-500 flex items-center gap-1.5 px-1">
                            <Info className="w-3.5 h-3.5" />
                            Quét lúc {new Date(result.generated_at).toLocaleString('vi-VN')}: {result.total_scanned ?? 0} hồ sơ công khai, hiện {rows.length} người điểm cao nhất. Mở lại trong 6 giờ không bị trừ Credit (trừ khi sửa JD).
                        </p>
                    )}

                    {isLoadingLast || isRunning ? (
                        <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div></div>
                    ) : !result ? (
                        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700">
                            <Search className="w-10 h-10 mx-auto text-slate-300 mb-3" />
                            <p className="text-slate-500 font-medium">Chọn chiến dịch rồi bấm &quot;Tìm ứng viên&quot;.</p>
                        </div>
                    ) : rows.length === 0 ? (
                        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700">
                            <p className="text-slate-500 font-medium">Không có ứng viên công khai nào hợp với mức lương / địa điểm của chiến dịch.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {rows.map(row => (
                                <div key={row.applicant_user_id} className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col xl:flex-row gap-5 xl:items-center">
                                    <div className="flex items-center gap-4 xl:w-1/4 min-w-0">
                                        <div className="w-14 h-14 shrink-0 rounded-2xl flex flex-col items-center justify-center bg-primary-50 dark:bg-primary-500/10 border border-primary-200 dark:border-primary-500/30">
                                            <span className="text-lg font-black text-primary-700 dark:text-primary-300 leading-none">{Math.round(row.total_score)}</span>
                                            <span className="text-[9px] font-bold text-primary-500 uppercase">điểm</span>
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="font-bold text-slate-800 dark:text-white truncate flex items-center gap-1.5">
                                                <span className="truncate">{row.full_name}</span>
                                                {row.has_pro_badge && <span title="Ứng viên dùng gói Pro/VIP" className="shrink-0 px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300 text-[10px] font-black tracking-wider">PRO</span>}
                                            </h3>
                                            <p className="text-xs text-slate-500 truncate">{row.headline || 'Ứng viên'}</p>
                                            <div className="flex flex-wrap gap-1.5 mt-1">
                                                <DoNotContactBadge label={row.do_not_contact} />
                                                {row.already_applied && <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30">Đã ứng tuyển</span>}
                                                {row.invited && !row.already_applied && <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-amber-50 text-amber-600 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30">Đã mời</span>}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-slate-500 xl:w-1/5">
                                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {row.location || 'Chưa rõ'}</span>
                                        <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" /> {row.years_of_experience ?? 0} năm</span>
                                        <span className="flex items-center gap-1"><GraduationCap className="w-3.5 h-3.5" /> {row.education_level || 'N/A'}</span>
                                        <span>Mong muốn: {formatSalary(row.expected_salary_min, row.expected_salary_max)}</span>
                                    </div>

                                    <div className="flex-1 space-y-1.5 min-w-0">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                            {row.matched_skills.length > 0 ? row.matched_skills.slice(0, 8).map(s => (
                                                <span key={s} className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">{s}</span>
                                            )) : <span className="text-xs text-slate-400 italic">Không có kỹ năng khớp</span>}
                                        </div>
                                        {row.missing_skills.length > 0 && (
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                                                {row.missing_skills.slice(0, 8).map(s => (
                                                    <span key={s} className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">{s}</span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex gap-2 shrink-0">
                                        <button onClick={() => save(row)} disabled={busyId === row.applicant_user_id}
                                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-50 ${row.is_saved
                                                ? 'border-primary-200 text-primary-600 bg-primary-50 dark:bg-primary-500/10 dark:border-primary-500/30'
                                                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
                                            {row.is_saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />} {row.is_saved ? 'Đã lưu' : 'Lưu'}
                                        </button>
                                        <button onClick={() => setInviting(row)} disabled={busyId === row.applicant_user_id || row.invited || row.already_applied}
                                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-primary-600 hover:bg-primary-700 text-white disabled:opacity-50 disabled:cursor-not-allowed">
                                            <Send className="w-4 h-4" /> {row.invitation_response ? t(`contact.hunted.${row.invitation_response}`) : row.invited ? 'Đã mời' : 'Mời ứng tuyển'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}

            {inviting && (
                <InviteModal applicantId={inviting.applicant_user_id} name={inviting.full_name} jobs={openJobs} jobId={jobId} label={inviting.do_not_contact}
                    onClose={() => setInviting(null)} onInvited={() => onInvited(inviting)} />
            )}
        </div>
    );
}
