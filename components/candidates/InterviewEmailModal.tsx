'use client';

import { useEffect, useState } from 'react';
import { Send, X, Calendar, MapPin, Link as LinkIcon, MessageSquare, Clock, Users, Tag, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { companyService } from '@/features/company/company.service';
import { InterviewScheduleInput, localInputToIso } from '@/features/interview/interview.service';
import { useAuthStore } from '@/store/useAuthStore';
import TemplatePicker from '@/components/contact/TemplatePicker';
import ScheduleConflicts from '@/components/candidates/ScheduleConflicts';
import { RowListSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';
import { useLoadState } from '@/hooks/useLoadState';
import { matches } from '@/utils/fold';

interface InterviewEmailModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: { send_email: boolean, interview_schedule?: InterviewScheduleInput }) => void | Promise<void>;
    candidateName: string;
    jobTitle?: string;
    /** Thêm vòng cho đơn đã ở "Phỏng vấn": lịch là bắt buộc. */
    mode?: 'status' | 'add_round';
    defaultRoundName?: string;
    /** Cảnh báo khi ứng viên hoặc người phỏng vấn trùng lịch */
    applicationId?: string;
}

/** Up to this many people the list is read at a glance; above it a search box appears. */
const MEMBER_SEARCH_FROM = 8;

interface Member { id: string; full_name?: string; email?: string; is_verified?: boolean }

/**
 * Lên lịch một vòng phỏng vấn (P3 nhóm 3). Mỗi vòng là một bản ghi lịch phỏng vấn riêng
 * (thời gian thật, thời lượng, hội đồng), thay cho ô thời gian gõ tự do trước đây.
 */
export default function InterviewEmailModal({ isOpen, onClose, onConfirm, candidateName, jobTitle, mode = 'status', defaultRoundName, applicationId }: InterviewEmailModalProps) {
    const { user } = useAuthStore();
    const [withSchedule, setWithSchedule] = useState(true);
    const [sendEmail, setSendEmail] = useState(true);
    const [members, setMembers] = useState<Member[]>([]);
    const [memberSearch, setMemberSearch] = useState('');
    const { isLoading, setIsLoading, hasError, setHasError, attempt, retry } = useLoadState();
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        round_name: defaultRoundName || 'Vòng 1',
        scheduled_time: '',
        duration_minutes: 60,
        location: '',
        meeting_link: '',
        message: '',
        interviewers: user?.id ? [user.id] : [] as string[],
    });

    useEffect(() => {
        if (!isOpen) return;
        companyService.getMembers()
            .then((res: any) => {
                const list: Member[] = Array.isArray(res) ? res : (Array.isArray(res?.data) ? res.data : []);
                setMembers(list.filter(m => m.is_verified !== false));
            })
            .catch(() => setHasError(true))
            .finally(() => setIsLoading(false));
    }, [isOpen, attempt, setHasError, setIsLoading]);

    if (!isOpen) return null;

    const scheduleRequired = mode === 'add_round';
    const hasSchedule = scheduleRequired || withSchedule;

    const shownMembers = members.filter(m => matches(`${m.full_name || ''} ${m.email || ''}`, memberSearch));

    const toggleInterviewer = (id: string) => setFormData(prev => ({
        ...prev,
        interviewers: prev.interviewers.includes(id) ? prev.interviewers.filter(x => x !== id) : [...prev.interviewers, id],
    }));

    const handleSubmit = async () => {
        if (!hasSchedule) {
            setIsSaving(true);
            try { await onConfirm({ send_email: false }); } finally { setIsSaving(false); }
            return;
        }
        if (!formData.scheduled_time) return toast.error('Vui lòng chọn thời gian phỏng vấn');
        if (new Date(formData.scheduled_time).getTime() < Date.now()) return toast.error('Thời gian phỏng vấn phải ở tương lai');
        if (!formData.location.trim() && !formData.meeting_link.trim()) return toast.error('Vui lòng nhập địa điểm hoặc link tham gia');
        if (formData.interviewers.length === 0) return toast.error('Chọn ít nhất một người phỏng vấn');
        setIsSaving(true);
        try {
            await onConfirm({
                send_email: sendEmail,
                interview_schedule: {
                    round_name: formData.round_name.trim() || undefined,
                    scheduled_time: localInputToIso(formData.scheduled_time),
                    duration_minutes: Number(formData.duration_minutes) || 60,
                    location: formData.location.trim() || undefined,
                    meeting_link: formData.meeting_link.trim() || undefined,
                    message: formData.message.trim() || undefined,
                    interviewers: formData.interviewers,
                },
            });
        } finally {
            setIsSaving(false);
        }
    };

    const inputCls = 'w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-sm focus:border-purple-500 dark:text-white';
    const labelCls = 'flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2';

    return (
        <div className="fixed inset-0 bg-slate-900/60 z-100 flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col max-h-[90vh]">

                <div className="bg-purple-50 dark:bg-purple-500/10 p-6 border-b border-purple-100 dark:border-purple-500/20 relative shrink-0">
                    <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-white dark:bg-slate-800 rounded-full text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-white shadow-sm transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-white">{scheduleRequired ? 'Thêm vòng phỏng vấn' : 'Chuyển sang Phỏng vấn'}</h3>
                    <p className="mt-1 text-sm text-text-muted">Ứng viên: <strong>{candidateName}</strong></p>
                </div>

                <div className="p-6 space-y-5 overflow-y-auto custom-scrollbar">
                    {!scheduleRequired && (
                        <label className="flex items-start gap-3 cursor-pointer p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-purple-300 transition-colors">
                            <input type="checkbox" className="mt-1 w-4 h-4 accent-purple-600 rounded" checked={withSchedule} onChange={(e) => setWithSchedule(e.target.checked)} />
                            <div>
                                <span className="block text-sm font-semibold text-slate-800 dark:text-white">Lên lịch vòng phỏng vấn ngay</span>
                                <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">Bỏ chọn nếu chỉ đổi trạng thái, lên lịch sau trong mục Lịch phỏng vấn.</span>
                            </div>
                        </label>
                    )}

                    {hasSchedule && (
                        <div className="space-y-4 animate-in slide-in-from-top-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelCls}><Tag className="w-4 h-4 text-purple-500 dark:text-purple-400" /> Tên vòng</label>
                                    <input type="text" maxLength={100} className={inputCls} value={formData.round_name} onChange={(e) => setFormData({ ...formData, round_name: e.target.value })} />
                                </div>
                                <div>
                                    <label className={labelCls}><Clock className="w-4 h-4 text-purple-500 dark:text-purple-400" /> Thời lượng (phút)</label>
                                    <input type="number" min={15} max={480} step={15} className={inputCls} value={formData.duration_minutes} onChange={(e) => setFormData({ ...formData, duration_minutes: Number(e.target.value) })} />
                                </div>
                            </div>

                            <div>
                                <label className={labelCls}><Calendar className="w-4 h-4 text-purple-500 dark:text-purple-400" /> Thời gian <span className="text-rose-600 dark:text-rose-400">*</span></label>
                                <input type="datetime-local" className={inputCls} value={formData.scheduled_time} onChange={(e) => setFormData({ ...formData, scheduled_time: e.target.value })} />
                            </div>

                            <div>
                                <label className={labelCls}><MapPin className="w-4 h-4 text-purple-500 dark:text-purple-400" /> Địa điểm / hình thức</label>
                                <input type="text" maxLength={300} placeholder="VD: Tầng 3, Tòa nhà X / Phỏng vấn Online" className={inputCls} value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
                            </div>

                            <div>
                                <label className={labelCls}><LinkIcon className="w-4 h-4 text-purple-500 dark:text-purple-400" /> Link tham gia</label>
                                <input type="url" maxLength={500} placeholder="VD: https://meet.google.com/xyz" className={inputCls} value={formData.meeting_link} onChange={(e) => setFormData({ ...formData, meeting_link: e.target.value })} />
                            </div>

                            <div>
                                <label className={labelCls}><Users className="w-4 h-4 text-purple-500 dark:text-purple-400" /> Hội đồng phỏng vấn <span className="text-rose-600 dark:text-rose-400">*</span> {members.length > MEMBER_SEARCH_FROM && <span className="font-normal text-text-muted">đã chọn {formData.interviewers.length}</span>}</label>
                                {members.length > MEMBER_SEARCH_FROM && (
                                    <input type="search" aria-label="Tìm người phỏng vấn" placeholder="Tìm theo tên hoặc email" className={`${inputCls} mb-2`} value={memberSearch} onChange={e => setMemberSearch(e.target.value)} />
                                )}
                                <div className="max-h-36 overflow-y-auto space-y-1 p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
                                    {isLoading ? (
                                        <RowListSkeleton bare items={2} label="Đang tải danh sách nhân sự" />
                                    ) : hasError ? (
                                        <LoadError compact onRetry={retry} />
                                    ) : shownMembers.length === 0 ? (
                                        <p className="p-2 text-xs text-text-muted">Không tìm thấy nhân sự phù hợp.</p>
                                    ) : shownMembers.map(m => (
                                        <label key={m.id} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-800 cursor-pointer text-sm text-slate-700 dark:text-slate-200">
                                            <input type="checkbox" className="w-4 h-4 accent-purple-600" checked={formData.interviewers.includes(m.id)} onChange={() => toggleInterviewer(m.id)} />
                                            <span className="truncate">{m.full_name || m.email}{m.id === user?.id ? ' (bạn)' : ''}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <ScheduleConflicts start={formData.scheduled_time} duration={Number(formData.duration_minutes) || 60} interviewers={formData.interviewers} applicationId={applicationId} />

                            <div>
                                <label className={labelCls}><MessageSquare className="w-4 h-4 text-purple-500 dark:text-purple-400" /> Lời nhắn cho ứng viên</label>
                                <TemplatePicker kind="interview" value={formData.message} onChange={(message) => setFormData(prev => ({ ...prev, message }))} maxLength={2000} candidateName={candidateName} jobTitle={jobTitle} />
                                <textarea rows={3} maxLength={2000} placeholder="VD: Bạn nhớ mang theo laptop..." className={`${inputCls} resize-none`} value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} />
                            </div>

                            <label className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" className="w-4 h-4 accent-purple-600 rounded" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />
                                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Gửi email mời phỏng vấn cho ứng viên</span>
                            </label>
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-end gap-3 shrink-0">
                    <button onClick={onClose} className="px-5 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition-colors">
                        Hủy bỏ
                    </button>
                    <button onClick={handleSubmit} disabled={isSaving} className="px-6 py-2.5 text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-lg transition-all flex items-center gap-2 disabled:opacity-70">
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        {hasSchedule ? (sendEmail ? 'Lên lịch & Gửi mail' : 'Lên lịch') : 'Xác nhận'}
                    </button>
                </div>
            </div>
        </div>
    );
}
