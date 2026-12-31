'use client';

import { useEffect, useState } from 'react';
import { useShortcut } from '@/hooks/useShortcut';
import { AlertTriangle, Search, LayoutList, Kanban } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import apiClient from '@/lib/api-client';
import toast from 'react-hot-toast';
import { ApplicationStatus, UserRole } from '@/types';
import { useCredits } from '@/hooks/useCredits';
import { APPLICATION_STATUS_CONFIG } from "@/constants/application.constants";
import CandidateListView from './CandidateListView';
import CandidateKanban from '@/components/candidates/CandidateKanban';
import JobDetailModals from './JobDetailModals';
import RejectReasonModal, { ResultMessage } from '@/components/candidates/RejectReasonModal';
import CompareModal from '@/components/candidates/CompareModal';
import HistoryModal from '@/components/contact/HistoryModal';
import MessageThread from '@/components/contact/MessageThread';
import OfferModal from '@/components/contact/OfferModal';
import OfferApprovalModal from '@/components/contact/OfferApprovalModal';
import OnboardingModal from '@/components/contact/OnboardingModal';
import OnQueryParam from '@/components/shared/OnQueryParam';
import { btnSmall } from '@/components/ui/Dialog';
import { contactService, OfferInput } from '@/features/contact/contact.service';
import { downloadCvZip } from '@/features/job/downloadCvs';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError, downloadFile } from '@/utils/download';
import InterviewRoundsModal from '@/components/candidates/InterviewRoundsModal';

/** Cards drawn at once in the list view; "Xem thêm" draws the next ones. */
const LIST_STEP = 50;

interface TabCandidatesProps {
    candidates: any[];
    setCandidates: (val: any) => void;
    jobTitle?: string;
    jobId: string;
    /** False when the meaning of the job text could not be computed: the scores lack that part. */
    semanticReady: boolean;
}

/** Same limit as the .zip and the bulk status change on the server. */
const MAX_SELECTED = 100;
const WAITING_DAYS = 7;
const WAITING_STATUSES: string[] = [ApplicationStatus.NEW, ApplicationStatus.REVIEWING];

export default function TabCandidates({ candidates, setCandidates, jobTitle, jobId, semanticReady }: TabCandidatesProps) {
    const { t } = useTranslation();
    const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
    const { checkCredits, invalidateCredits } = useCredits();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [suitabilityFilter, setSuitabilityFilter] = useState('All');
    const [sortBy, setSortBy] = useState('score_high');
    const [visibleCount, setVisibleCount] = useState(LIST_STEP);
    const [expandedInsights, setExpandedInsights] = useState<Record<string, boolean>>({});
    const [editingNote, setEditingNote] = useState<{ id: string } | null>(null);
    const [noteInput, setNoteInput] = useState('');
    const [selectedCandidateForSkills, setSelectedCandidateForSkills] = useState<any>(null);
    const [previewFile, setPreviewFile] = useState<{ url: string, name: string, appId: string } | null>(null);
    const [emailModalData, setEmailModalData] = useState<any>(null);
    const [isGeneratingInterview, setIsGeneratingInterview] = useState<string | null>(null);
    const [interviewQuestions, setInterviewQuestions] = useState<{ appId: string, questions: any[] } | null>(null);
    const [resultFor, setResultFor] = useState<{ kind: 'rejected' | 'hired', cvs: any[] } | null>(null);
    const [offerFor, setOfferFor] = useState<any>(null);
    const [approvalFor, setApprovalFor] = useState<any>(null);
    const [onboardingFor, setOnboardingFor] = useState<any>(null);
    const isOwner = useAuthStore(s => s.user?.role) === UserRole.HR_OWNER;
    const [threadFor, setThreadFor] = useState<any>(null);
    const [historyFor, setHistoryFor] = useState<any>(null);
    const [comparing, setComparing] = useState(false);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [focusId, setFocusId] = useState<string | null>(null);
    const [waitingOnly, setWaitingOnly] = useState(false);
    const [isBulkSaving, setIsBulkSaving] = useState(false);
    const [roundsFor, setRoundsFor] = useState<{ id: string, status?: string, name: string } | null>(null);
    const candidateName = (cv: any) => cv?.candidate_name || cv?.cv_snapshot?.display_name || cv?.cv_snapshot?.filename || cv?.filename || 'Ứng viên';

    const emailOf = (cv: any): string | undefined => cv?.cv_snapshot?.candidate_info?.email;
    const isWaiting = (cv: any) => (cv.waiting_days ?? 0) >= WAITING_DAYS;
    const waitingCount = candidates.filter(isWaiting).length;

    // J and K walk the rows of the list; Enter on a row opens the CV (CandidateListView).
    const walk = (step: number) => {
        const rows = [...document.querySelectorAll<HTMLElement>('[data-candidate-row]')];
        const at = rows.findIndex(row => row.contains(document.activeElement));
        rows[at < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, at + step))]?.focus();
    };
    useShortcut('row_next', () => walk(1));
    useShortcut('row_prev', () => walk(-1));

    /** Opened from the quick search with ?candidate=: show that row, whatever the filters were. */
    const showCandidate = (id: string) => {
        setViewMode('list');
        setSearchTerm('');
        setStatusFilter('All');
        setSuitabilityFilter('All');
        setWaitingOnly(false);
        setVisibleCount(Math.max(LIST_STEP, candidates.length));
        setFocusId(id);
    };
    useEffect(() => {
        if (!focusId) return;
        document.querySelector<HTMLElement>(`[data-candidate-row="${CSS.escape(focusId)}"]`)?.focus();
    }, [focusId]);

    const filteredCandidates = candidates.filter(cv => {
        const snapshot = cv.cv_snapshot || {};
        const cInfo = snapshot.candidate_info || {};
        const filename = snapshot.filename || '';

        const matchesSearch = filename.toLowerCase().includes(searchTerm.toLowerCase()) || candidateName(cv).toLowerCase().includes(searchTerm.toLowerCase()) || (cInfo.email && cInfo.email.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesStatus = statusFilter === 'All' || cv.status === statusFilter;
        const matchesSuitability = suitabilityFilter === 'All' || (cv.ai_score?.total_score || 0) >= 50;

        return matchesSearch && matchesStatus && matchesSuitability && (!waitingOnly || isWaiting(cv));
    }).sort((a, b) => {
        if (sortBy === 'score_high') return (b.ai_score?.total_score || 0) - (a.ai_score?.total_score || 0);
        if (sortBy === 'score_low') return (a.ai_score?.total_score || 0) - (b.ai_score?.total_score || 0);
        const dateA = new Date(a.applied_at?.$date || a.applied_at || 0).getTime();
        const dateB = new Date(b.applied_at?.$date || b.applied_at || 0).getTime();
        if (sortBy === 'newest') return dateB - dateA;
        if (sortBy === 'oldest') return dateA - dateB;
        return 0;
    });

    const kanbanCandidates = filteredCandidates.map(c => ({
        ...c, filename: c.cv_snapshot?.filename || c.filename, file_url: c.cv_snapshot?.file_url || c.file_url, candidate_info: c.cv_snapshot?.candidate_info || c.candidate_info,
    }));

    const handleStatusChange = async (appId: string, newStatus: string, candidateInfo?: any) => {
        if (newStatus === ApplicationStatus.INTERVIEW) {
            setEmailModalData({ appId, newStatus, ...candidateInfo, filename: candidateName(candidateInfo) });
            return;
        }
        if (newStatus === ApplicationStatus.REJECTED || newStatus === ApplicationStatus.HIRED) {
            setResultFor({ kind: newStatus, cvs: [candidateInfo] });
            return;
        }
        if (newStatus === ApplicationStatus.OFFERED) {
            setOfferFor(candidateInfo);
            return;
        }
        await executeStatusUpdate(appId, newStatus);
    };

    const executeStatusUpdate = async (appId: string, newStatus: string, emailData?: any, extra?: Partial<ResultMessage> & { offer?: OfferInput }) => {
        try {
            const payload: any = { status: newStatus };
            if (extra) Object.assign(payload, { rejection_reason: extra.reason, candidate_message: extra.candidate_message, send_email: extra.send_email, offer: extra.offer });
            if (emailData) {
                payload.send_email = emailData.send_email || false;
                if (emailData.interview_schedule) payload.interview_schedule = emailData.interview_schedule;
            }
            const { data } = await apiClient.patch(`/cv/applications/${appId}`, payload);
            if (data.pending_approval && extra?.offer) return showWaitingOffer(appId, extra.offer, data.message);
            toast.success("Cập nhật trạng thái thành công");
            applyStatus([appId], newStatus, { offer_request: null, onboarding: null, ...(extra?.offer ? { offer_detail: { ...extra.offer, response: null } } : {}) });
            setEmailModalData(null);
            setResultFor(null);
            setOfferFor(null);
        } catch (error: any) {
            toast.error(error.response?.data?.detail || "Lỗi khi cập nhật trạng thái");
        }
    };

    const patch = (id: string, more: object) => setCandidates((prev: any[]) => prev.map(cv => cv.id === id ? { ...cv, ...more } : cv));

    /** H5: the member's offer waits for the Owner; the status and what the candidate sees stay the same. */
    const showWaitingOffer = (id: string, offer: OfferInput, message: string) => {
        patch(id, { offer_request: { status: 'pending', offer } });
        toast.success(message, { duration: 6000 });
        setOfferFor(null);
    };

    const applyStatus = (ids: string[], status: string, more: object = {}) => setCandidates((prev: any[]) => prev.map(cv =>
        ids.includes(cv.id) ? { ...cv, ...more, status, waiting_days: WAITING_STATUSES.includes(status) ? 0 : null } : cv));

    const bulkStatus = async (cvs: any[], status: 'reviewing' | 'rejected', result?: ResultMessage) => {
        setIsBulkSaving(true);
        try {
            const res = await contactService.bulkStatus({
                application_ids: cvs.map(c => c.id), status, rejection_reason: result?.reason, candidate_message: result?.candidate_message, send_email: result?.send_email,
            });
            applyStatus(res.updated_ids, status);
            if (res.updated_ids.length) toast.success(t('contact.bulk.updated', { count: res.updated_ids.length }));
            if (res.skipped.length) toast.error(`${t('contact.bulk.skipped', { count: res.skipped.length })}: ${res.skipped.slice(0, 3).map(s => `${s.name || ''} (${s.reason})`).join('; ')}`, { duration: 8000 });
            setSelectedIds(res.skipped.map(s => s.id));
            setResultFor(null);
        } catch (e) {
            toast.error(apiError(e, t('contact.bulk.error')));
        } finally {
            setIsBulkSaving(false);
        }
    };

    const saveOffer = async (offer: OfferInput, sendEmail: boolean) => {
        if (offerFor.status !== ApplicationStatus.OFFERED) return executeStatusUpdate(offerFor.id, ApplicationStatus.OFFERED, undefined, { offer, send_email: sendEmail });
        try {
            const res = await contactService.sendOffer(offerFor.id, offer, sendEmail);
            if (res.pending_approval) return showWaitingOffer(offerFor.id, offer, res.message);
            toast.success(t('contact.offer.sent'));
            applyStatus([offerFor.id], ApplicationStatus.OFFERED, { offer_request: null, offer_detail: { ...offer, response: null } });
            setOfferFor(null);
        } catch (e) {
            toast.error(apiError(e, t('contact.offer.error')));
        }
    };

    const selected = candidates.filter(c => selectedIds.includes(c.id));
    const toggleSelected = (id: string) => setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : prev.length >= MAX_SELECTED ? prev : [...prev, id]);
    const allSelected = filteredCandidates.length > 0 && filteredCandidates.slice(0, MAX_SELECTED).every(c => selectedIds.includes(c.id));
    const find = (id: string) => candidates.find(c => c.id === id);

    /** From the badge or the notification: the Owner decides, the member corrects what was returned. */
    const openOffer = (cv: any) => {
        if (isOwner && cv?.offer_request?.status === 'pending') setApprovalFor(cv);
        else if (cv?.offer_request) setOfferFor(cv);
    };

    const handleToggleView = async (cv: any) => {
        const newStatus = !cv.is_viewed;
        try {
            await apiClient.patch(`/cv/applications/${cv.id}/view`, { is_viewed: newStatus });
            setCandidates((prev: any[]) => prev.map(c => c.id === cv.id ? { ...c, is_viewed: newStatus } : c));
            toast.success(newStatus ? "Đã đánh dấu Đã xem" : "Đã đánh dấu Chưa xem");
        } catch (e) {
            toast.error("Lỗi cập nhật trạng thái");
        }
    };

    const handleViewCV = async (cv: any) => {
        const fileUrl = cv.cv_snapshot?.file_url || cv.file_url;
        const filename = cv.cv_snapshot?.filename || cv.filename;
        setPreviewFile({ url: fileUrl, name: filename, appId: cv.id });

        if (!cv.is_viewed) {
            try {
                await apiClient.patch(`/cv/applications/${cv.id}/view`, { is_viewed: true });
                setCandidates((prev: any[]) => prev.map(c => c.id === cv.id ? { ...c, is_viewed: true } : c));
            } catch (e) {
                console.error("Lỗi đánh dấu đã xem", e);
            }
        }
    };

    const handleViewLetter = (cv: any) => {
        setPreviewFile({ url: cv.cover_letter.file_url, name: cv.cover_letter.name, appId: '' });
    };

    const handleRemoveFromJob = async (appId: string, filename: string) => {
        if (!confirm(`Gỡ CV ${filename} khỏi chiến dịch này?`)) return;
        try {
            await apiClient.delete(`/cv/applications/${appId}`);
            toast.success("Đã gỡ CV khỏi chiến dịch");
            setCandidates((prev: any[]) => prev.filter(cv => cv.id !== appId));
        } catch (error: any) {
            toast.error(error.response?.data?.detail || "Lỗi khi gỡ CV");
        }
    };

    const handleSaveNote = async () => {
        if (!editingNote || !noteInput.trim()) return toast.error("Vui lòng nhập nội dung");
        try {
            await apiClient.patch(`/cv/applications/${editingNote.id}`, { note_to_add: noteInput });
            toast.success("Đã thêm ghi chú mới");
            setCandidates((prev: any[]) => prev.map(cv => cv.id === editingNote.id ? { ...cv, notes: [...(cv.notes || []), noteInput] } : cv));
            setEditingNote(null);
            setNoteInput('');
        } catch (error: any) {
            toast.error("Lỗi khi lưu ghi chú");
        }
    };

    const handleGenerateInterviewQuestions = async (cv: any) => {
        if (cv.ai_interview_questions) {
            setInterviewQuestions({ appId: cv.id, questions: cv.ai_interview_questions });
            return;
        }

        // LƯU Ý: CẤM XÓA VĨNH VIỄN ĐOẠN NÀY
        if (!checkCredits(2, 'Sinh câu hỏi phỏng vấn bằng AI')) return;

        setIsGeneratingInterview(cv.id);
        try {
            const res = await apiClient.get(`/cv/applications/${cv.id}/ai-interview`);
            setInterviewQuestions({ appId: cv.id, questions: res.data.data });
            toast.success("AI đã sinh câu hỏi thành công");
            invalidateCredits();
            setCandidates((prev: any[]) => prev.map(c => c.id === cv.id ? { ...c, ai_interview_questions: res.data.data } : c));
        } catch (error: any) {
            toast.error(error.response?.data?.detail || "Lỗi khi sinh câu hỏi phỏng vấn");
        } finally {
            setIsGeneratingInterview(null);
        }
    };

    return (
        <div className="space-y-4">
            {/* Opened from a notification */}
            <OnQueryParam name="candidate" onValue={showCandidate} />
            <OnQueryParam name="messages" onValue={(id) => { if (find(id)) setThreadFor(find(id)); }} />
            <OnQueryParam name="rounds" onValue={(id) => { const cv = find(id); if (cv) setRoundsFor({ id: cv.id, status: cv.status, name: candidateName(cv) }); }} />
            <OnQueryParam name="offer" onValue={(id) => openOffer(find(id))} />
            <OnQueryParam name="waiting" onValue={() => { setWaitingOnly(true); setViewMode('list'); }} />

            {!semanticReady && candidates.length > 0 && (
                <p role="status" className="flex items-start gap-2 rounded-lg border border-warning-500 bg-surface px-4 py-3 text-sm text-text">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning-600 dark:text-warning-400" /> {t('contact.job.semantic_off')}
                </p>
            )}

            {/* THANH CÔNG CỤ */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:p-5 dark:border-slate-800 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="min-w-0">
                            <h2 className="text-base font-semibold text-text">Bảng xếp hạng ứng viên</h2>
                            <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">{filteredCandidates.length} ứng viên phù hợp với bộ lọc</p>
                        </div>
                    </div>

                    <div className="grid w-full grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800 lg:w-auto">
                        <button onClick={() => setViewMode('list')} className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${viewMode === 'list' ? 'bg-white text-primary-600 shadow-sm dark:bg-slate-700 dark:text-primary-300' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}>
                            <LayoutList className="h-4 w-4" />
                            Danh sách
                        </button>
                        <button onClick={() => setViewMode('kanban')} className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${viewMode === 'kanban' ? 'bg-white text-primary-600 shadow-sm dark:bg-slate-700 dark:text-primary-300' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}>
                            <Kanban className="h-4 w-4" />
                            Kanban
                        </button>
                    </div>
                </div>

                <div className="grid gap-3 p-4 sm:p-5 xl:grid-cols-12">
                    <div className="relative xl:col-span-5">
                        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
                        <input data-page-search type="text" placeholder="Tìm kiếm tên ứng viên, email..." className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm font-medium outline-none transition-colors placeholder:font-normal focus:border-primary-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3 xl:col-span-7">
                        <select className="h-11 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium outline-none transition-colors focus:border-primary-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900" value={suitabilityFilter} onChange={e => setSuitabilityFilter(e.target.value)}>
                            <option value="All">Tất cả mức độ</option>
                            <option value="Suitable">Chỉ CV phù hợp (≥50đ)</option>
                        </select>

                        <select className="h-11 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium outline-none transition-colors focus:border-primary-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                            <option value="All">Tất cả trạng thái</option>
                            {Object.values(APPLICATION_STATUS_CONFIG).map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                        </select>

                        <select className="h-11 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium outline-none transition-colors focus:border-primary-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                            <option value="score_high">Điểm AI: Giảm dần</option>
                            <option value="score_low">Điểm AI: Tăng dần</option>
                            <option value="newest">Ngày nộp: Mới nhất</option>
                            <option value="oldest">Ngày nộp: Cũ nhất</option>
                        </select>
                    </div>
                </div>

                {viewMode === 'list' && candidates.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border px-4 py-3 text-sm text-text sm:px-5">
                        <label className="flex items-center gap-2">
                            <input type="checkbox" className="h-4 w-4 accent-primary-600" checked={allSelected}
                                onChange={() => setSelectedIds(allSelected ? [] : filteredCandidates.slice(0, MAX_SELECTED).map(c => c.id))} />
                            {selected.length ? t('contact.bulk.selected', { count: selected.length }) : t('contact.bulk.select_all')}
                        </label>
                        <label className="mr-auto flex items-center gap-2">
                            <input type="checkbox" className="h-4 w-4 accent-primary-600" checked={waitingOnly} onChange={e => setWaitingOnly(e.target.checked)} />
                            {t('contact.waiting.filter', { days: WAITING_DAYS, count: waitingCount })}
                        </label>
                        {selected.length > 0 && (
                            <>
                                <button type="button" disabled={isBulkSaving} onClick={() => bulkStatus(selected, 'reviewing')} className={btnSmall}>{t('contact.bulk.reviewing')}</button>
                                <button type="button" disabled={isBulkSaving} onClick={() => setResultFor({ kind: 'rejected', cvs: selected })} className={btnSmall}>{t('contact.bulk.reject')}</button>
                                <button type="button" onClick={() => downloadCvZip(jobId, jobTitle || '', selected.map(c => c.id))} className={btnSmall}>{t('contact.bulk.download')}</button>
                                <button type="button" disabled={selected.length < 2 || selected.length > 3} title={t('contact.compare.pick')} onClick={() => setComparing(true)} className={btnSmall}>{t('contact.bulk.compare')}</button>
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* DANH SÁCH / KANBAN */}
            {filteredCandidates.length === 0 ? (
                <EmptyState art="people" title={candidates.length ? 'Không có ứng viên nào khớp bộ lọc' : 'Chưa có ứng viên nào'} description={candidates.length ? 'Thử bớt điều kiện lọc hoặc tìm bằng tên khác.' : 'Ứng viên nộp hồ sơ hoặc CV bạn đưa vào chiến dịch sẽ hiện ở đây.'} />
            ) : viewMode === 'kanban' ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50 sm:p-4">
                    <CandidateKanban candidates={kanbanCandidates} onOpenOffer={openOffer} onStatusChange={(id, status) => handleStatusChange(id, status, candidates.find(c => c.id === id))} onPreviewCV={(url, name) => handleViewCV({ id: candidates.find(c => c.cv_snapshot?.file_url === url || c.file_url === url)?.id, file_url: url, filename: name })} />
                </div>
            ) : (
                <div className="w-full">
                    <CandidateListView candidates={filteredCandidates.slice(0, visibleCount)} expandedInsights={expandedInsights} isGeneratingInterview={isGeneratingInterview} onStatusChange={handleStatusChange} onToggleView={handleToggleView} onViewCV={handleViewCV} onViewLetter={handleViewLetter} onAddNote={(id) => { setEditingNote({ id }); setNoteInput(''); }} onRemoveFromJob={handleRemoveFromJob} onToggleInsightExpand={(id) => setExpandedInsights(prev => ({ ...prev, [id]: !prev[id] }))} onViewSkills={setSelectedCandidateForSkills} onGenerateQuestions={handleGenerateInterviewQuestions} onOpenRounds={(cv) => setRoundsFor({ id: cv.id, status: cv.status, name: candidateName(cv) })}
                        selectedIds={selectedIds} onToggleSelected={toggleSelected} onOpenMessages={setThreadFor} onOpenHistory={setHistoryFor} onEditOffer={setOfferFor} onOpenOffer={openOffer} onOnboarding={setOnboardingFor}
                        onDownloadCV={(cv) => downloadFile({ url: `/cv/applications/${cv.id}/file` }, t('contact.download.error'))} />
                    {filteredCandidates.length > visibleCount && (
                        <button onClick={() => setVisibleCount(n => n + LIST_STEP)} className="mt-4 w-full rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-primary-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-primary-400 dark:hover:bg-slate-800">
                            Xem thêm ({filteredCandidates.length - visibleCount} ứng viên)
                        </button>
                    )}
                </div>
            )}

            <JobDetailModals editingNote={editingNote} setEditingNote={setEditingNote} noteInput={noteInput} setNoteInput={setNoteInput} handleSaveNote={handleSaveNote} interviewQuestions={interviewQuestions} setInterviewQuestions={setInterviewQuestions} emailModalData={emailModalData} setEmailModalData={setEmailModalData} executeStatusUpdate={executeStatusUpdate} selectedCandidateForSkills={selectedCandidateForSkills} setSelectedCandidateForSkills={setSelectedCandidateForSkills} previewFile={previewFile} setPreviewFile={setPreviewFile} candidates={candidates} jobTitle={jobTitle} handleStatusChange={handleStatusChange} />
            {resultFor && (
                <RejectReasonModal kind={resultFor.kind} candidateName={candidateName(resultFor.cvs[0])} jobTitle={jobTitle} count={resultFor.cvs.length}
                    hasEmail={resultFor.cvs.some(emailOf)} onClose={() => setResultFor(null)}
                    onConfirm={(result) => resultFor.cvs.length > 1
                        ? bulkStatus(resultFor.cvs, 'rejected', result)
                        : executeStatusUpdate(resultFor.cvs[0].id, resultFor.kind, undefined, result)} />
            )}
            {offerFor && (
                <OfferModal candidateName={candidateName(offerFor)} jobTitle={jobTitle} hasAccount={!!offerFor.applicant_user_id} hasEmail={!!emailOf(offerFor)}
                    current={offerFor.offer_request?.offer || (offerFor.status === ApplicationStatus.OFFERED ? offerFor.offer_detail : null)}
                    returnedReason={offerFor.offer_request?.status === 'returned' ? offerFor.offer_request.reason : null} onClose={() => setOfferFor(null)} onConfirm={saveOffer} />
            )}
            {approvalFor && (
                <OfferApprovalModal applicationId={approvalFor.id} candidateName={candidateName(approvalFor)} request={approvalFor.offer_request} onClose={() => setApprovalFor(null)}
                    onEdit={() => { setOfferFor(approvalFor); setApprovalFor(null); }}
                    onDone={(approved, reason) => {
                        const { id, offer_request: request } = approvalFor;
                        if (approved) applyStatus([id], ApplicationStatus.OFFERED, { offer_request: null, offer_detail: { ...request.offer, response: null } });
                        else patch(id, { offer_request: { ...request, status: 'returned', reason } });
                        setApprovalFor(null);
                    }} />
            )}
            {onboardingFor && (
                <OnboardingModal applicationId={onboardingFor.id} candidateName={candidateName(onboardingFor)} current={onboardingFor.onboarding} onClose={() => setOnboardingFor(null)}
                    onSaved={(onboarding) => { patch(onboardingFor.id, { onboarding }); setOnboardingFor(null); }} />
            )}
            {threadFor && (
                <MessageThread side="hr" applicationId={threadFor.id} name={candidateName(threadFor)} jobTitle={jobTitle} onClose={() => setThreadFor(null)}
                    onRead={(count) => setCandidates((prev: any[]) => prev.map(c => c.id === threadFor.id ? { ...c, message_count: count, unread_messages: 0 } : c))} />
            )}
            {historyFor && <HistoryModal applicationId={historyFor.id} name={candidateName(historyFor)} onClose={() => setHistoryFor(null)} />}
            {comparing && <CompareModal candidates={selected} onClose={() => setComparing(false)} />}
            {roundsFor && <InterviewRoundsModal application={roundsFor} onClose={() => setRoundsFor(null)} />}
        </div>
    );
}