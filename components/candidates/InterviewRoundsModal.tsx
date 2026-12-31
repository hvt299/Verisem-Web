'use client';

import { useCallback, useEffect, useState } from 'react';
import { CalendarClock, CalendarX, CheckCircle2, MapPin, Link as LinkIcon, Plus, UserX, Users, X, Clock, ClipboardList } from 'lucide-react';
import toast from 'react-hot-toast';
import { ApplicationStatus } from '@/types';
import InterviewEmailModal from '@/components/candidates/InterviewEmailModal';
import ScheduleConflicts from '@/components/candidates/ScheduleConflicts';
import ScorecardModal from '@/components/candidates/ScorecardModal';
import { CandidateAnswer } from '@/components/candidates/CandidateAnswer';
import { useTranslation } from '@/store/useLanguageStore';
import { RowListSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';
import { useLoadState } from '@/hooks/useLoadState';
import {
    InterviewRound, ROUND_STATUS_LABELS, formatRoundTime, interviewService, isoToLocalInput, localInputToIso,
} from '@/features/interview/interview.service';

const STATUS_STYLE: Record<string, string> = {
    scheduled: 'bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-300',
    completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
    cancelled: 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300',
    no_show: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
};

const detail = (e: unknown, fallback: string) =>
    (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail || fallback;

/**
 * Các vòng phỏng vấn của một đơn (P3 nhóm 3): xem, thêm vòng, dời lịch, ghi nhận kết quả
 * (đã phỏng vấn / vắng mặt) hoặc hủy. Đơn chỉ chuyển "Trúng tuyển" khi không còn vòng nào sắp tới.
 */
export default function InterviewRoundsModal({ application, onClose }: {
    application: { id: string; status?: string; name: string };
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const [scoring, setScoring] = useState<InterviewRound | null>(null);
    const [rounds, setRounds] = useState<InterviewRound[]>([]);
    const { isLoading, setIsLoading, hasError, setHasError, attempt, retry } = useLoadState();
    const [busyId, setBusyId] = useState<string | null>(null);
    const [adding, setAdding] = useState(false);
    const [rescheduling, setRescheduling] = useState<{ id: string; value: string; sendEmail: boolean } | null>(null);

    const load = useCallback(async () => {
        try {
            setRounds(await interviewService.byApplication(application.id));
        } catch {
            setHasError(true);
        } finally {
            setIsLoading(false);
        }
    }, [application.id, setHasError, setIsLoading]);

    useEffect(() => { load(); }, [load, attempt]);

    const act = async (round: InterviewRound, data: Parameters<typeof interviewService.update>[1], done: string) => {
        setBusyId(round.id);
        try {
            await interviewService.update(round.id, data);
            toast.success(done);
            setRescheduling(null);
            await load();
        } catch (e) {
            toast.error(detail(e, 'Không cập nhật được lịch phỏng vấn'));
        } finally {
            setBusyId(null);
        }
    };

    const cancel = (round: InterviewRound) => {
        const reason = window.prompt('Lý do hủy vòng phỏng vấn (ứng viên sẽ thấy, có thể để trống):');
        if (reason === null) return;
        const sendEmail = window.confirm('Gửi email báo hủy cho ứng viên?');
        act(round, { status: 'cancelled', cancel_reason: reason || undefined, send_email: sendEmail }, 'Đã hủy vòng phỏng vấn');
    };

    const canAdd = application.status === ApplicationStatus.INTERVIEW;

    return (
        <>
            <div className="fixed inset-0 bg-slate-900/60 z-90 flex items-center justify-center p-4 animate-in fade-in duration-200">
                <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col max-h-[90vh]">
                    <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-start justify-between shrink-0">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2"><CalendarClock className="w-5 h-5 text-primary-500 dark:text-primary-400" /> Lịch phỏng vấn</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{application.name}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            {canAdd && (
                                <button onClick={() => setAdding(true)} className="px-3 py-2 text-xs font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-xl flex items-center gap-1.5">
                                    <Plus className="w-4 h-4" /> Thêm vòng
                                </button>
                            )}
                            <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400"><X className="w-4 h-4" /></button>
                        </div>
                    </div>

                    <div className="p-6 overflow-y-auto custom-scrollbar space-y-3">
                        {isLoading ? (
                            <RowListSkeleton bare items={3} />
                        ) : hasError ? (
                            <LoadError compact onRetry={retry} />
                        ) : rounds.length === 0 ? (
                            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                                Chưa có vòng phỏng vấn nào.{canAdd ? ' Bấm "Thêm vòng" để lên lịch.' : ' Chuyển đơn sang "Phỏng vấn" để lên lịch.'}
                            </div>
                        ) : rounds.map(r => {
                            const isPast = new Date(r.scheduled_time).getTime() <= Date.now();
                            const open = r.status === 'scheduled';
                            return (
                                <div key={r.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="font-semibold text-slate-800 dark:text-white">{r.round_name}</p>
                                            <p className="text-sm text-slate-600 dark:text-slate-300 flex items-center gap-1.5 mt-1">
                                                <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" /> {formatRoundTime(r.scheduled_time)} · {r.duration_minutes} phút
                                            </p>
                                            {r.location && <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1"><MapPin className="w-3.5 h-3.5" /> {r.location}</p>}
                                            {r.meeting_url && <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1 truncate"><LinkIcon className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">{r.meeting_url}</span></p>}
                                            {!!r.interviewer_names?.length && <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1"><Users className="w-3.5 h-3.5" /> {r.interviewer_names.join(', ')}</p>}
                                            {r.status === 'cancelled' && r.cancel_reason && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Lý do hủy: {t(`contact.interview.cancel_codes.${r.cancel_reason}`, undefined, r.cancel_reason)}</p>}
                                            {open && <CandidateAnswer response={r.candidate_response} />}
                                        </div>
                                        <span className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-lg ${STATUS_STYLE[r.status]}`}>
                                            {open && isPast ? 'Chờ cập nhật kết quả' : ROUND_STATUS_LABELS[r.status]}
                                        </span>
                                    </div>

                                    {(r.status === 'completed' || (open && isPast)) && (
                                        <button onClick={() => setScoring(r)} className="mt-3 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center gap-1 hover:border-primary-300">
                                            <ClipboardList className="w-3.5 h-3.5" /> {t('contact.scorecard.open', { submitted: r.feedback_by?.length || 0, expected: r.interviewers.length })}
                                        </button>
                                    )}

                                    {open && rescheduling?.id === r.id && (
                                        <div className="mt-3"><ScheduleConflicts start={rescheduling.value} duration={r.duration_minutes} interviewers={r.interviewers} applicationId={r.application_id} excludeId={r.id} /></div>
                                    )}

                                    {open && (
                                        rescheduling?.id === r.id ? (
                                            <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-2">
                                                <input type="datetime-local" value={rescheduling.value} onChange={(e) => setRescheduling({ ...rescheduling, value: e.target.value })}
                                                    className="p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white outline-none focus:border-primary-500" />
                                                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                                                    <input type="checkbox" className="accent-primary-600" checked={rescheduling.sendEmail} onChange={(e) => setRescheduling({ ...rescheduling, sendEmail: e.target.checked })} /> Gửi email
                                                </label>
                                                <div className="flex gap-2 sm:ml-auto">
                                                    <button onClick={() => setRescheduling(null)} className="px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg">Hủy</button>
                                                    <button disabled={busyId === r.id || !rescheduling.value}
                                                        onClick={() => act(r, { scheduled_time: localInputToIso(rescheduling.value), send_email: rescheduling.sendEmail }, 'Đã dời lịch')}
                                                        className="px-3 py-1.5 text-xs font-semibold text-white bg-primary-600 rounded-lg disabled:opacity-60">Lưu</button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="mt-3 flex flex-wrap gap-2">
                                                <button onClick={() => setRescheduling({ id: r.id, value: isoToLocalInput(r.scheduled_time), sendEmail: true })} disabled={busyId === r.id}
                                                    className="px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center gap-1 hover:border-primary-300"><CalendarClock className="w-3.5 h-3.5" /> Dời lịch</button>
                                                {isPast && (
                                                    <>
                                                        <button onClick={() => act(r, { status: 'completed' }, 'Đã ghi nhận đã phỏng vấn')} disabled={busyId === r.id}
                                                            className="px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-lg flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Đã phỏng vấn</button>
                                                        <button onClick={() => act(r, { status: 'no_show' }, 'Đã ghi nhận vắng mặt')} disabled={busyId === r.id}
                                                            className="px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 rounded-lg flex items-center gap-1"><UserX className="w-3.5 h-3.5" /> Vắng mặt</button>
                                                    </>
                                                )}
                                                <button onClick={() => cancel(r)} disabled={busyId === r.id}
                                                    className="px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 rounded-lg flex items-center gap-1"><CalendarX className="w-3.5 h-3.5" /> Hủy vòng</button>
                                            </div>
                                        )
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {adding && (
                <InterviewEmailModal
                    isOpen
                    mode="add_round"
                    defaultRoundName={`Vòng ${rounds.length + 1}`}
                    candidateName={application.name}
                    applicationId={application.id}
                    onClose={() => setAdding(false)}
                    onConfirm={async ({ send_email, interview_schedule }) => {
                        if (!interview_schedule) return;
                        try {
                            await interviewService.addRound(application.id, interview_schedule, send_email);
                            toast.success('Đã thêm vòng phỏng vấn');
                            setAdding(false);
                            await load();
                        } catch (e) {
                            toast.error(detail(e, 'Không thêm được vòng phỏng vấn'));
                        }
                    }}
                />
            )}

            {scoring && <ScorecardModal roundId={scoring.id} title={`${application.name} · ${scoring.round_name}`} onClose={() => setScoring(null)} onSaved={load} />}
        </>
    );
}
