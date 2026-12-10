'use client';

import { useState } from 'react';
import { Ban, Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';

const QUICK_REASONS = ['Chưa đủ kinh nghiệm', 'Thiếu kỹ năng bắt buộc', 'Mức lương không phù hợp', 'Không đạt phỏng vấn', 'Ứng viên từ chối đề nghị'];

/** Bắt buộc nhập lý do khi từ chối đơn (P3 nhóm 3). Lý do chỉ HR thấy, ứng viên không thấy. */
export default function RejectReasonModal({ candidateName, onClose, onConfirm }: {
    candidateName: string;
    onClose: () => void;
    onConfirm: (reason: string) => Promise<void> | void;
}) {
    const [reason, setReason] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const submit = async () => {
        if (!reason.trim()) return toast.error('Vui lòng nhập lý do từ chối');
        setIsSaving(true);
        try { await onConfirm(reason.trim()); } finally { setIsSaving(false); }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-100 flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-start justify-between">
                    <div>
                        <h3 className="text-lg font-black text-slate-800 dark:text-white flex items-center gap-2"><Ban className="w-5 h-5 text-rose-500" /> Từ chối ứng viên</h3>
                        <p className="text-sm text-slate-500 mt-1">{candidateName}</p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400"><X className="w-4 h-4" /></button>
                </div>
                <div className="p-6 space-y-3">
                    <div className="flex flex-wrap gap-2">
                        {QUICK_REASONS.map(r => (
                            <button key={r} type="button" onClick={() => setReason(r)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${reason === r ? 'bg-rose-50 border-rose-300 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-rose-300'}`}>
                                {r}
                            </button>
                        ))}
                    </div>
                    <textarea rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Lý do từ chối (chỉ nội bộ HR thấy)"
                        className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-sm focus:border-rose-400 resize-none dark:text-white" />
                    <p className="text-xs text-slate-400">Từ chối là trạng thái kết thúc. Chỉ Owner mở lại được.</p>
                </div>
                <div className="p-6 pt-0 flex justify-end gap-3">
                    <button onClick={onClose} className="px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700">Hủy</button>
                    <button onClick={submit} disabled={isSaving} className="px-5 py-2.5 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl flex items-center gap-2 disabled:opacity-70">
                        {isSaving && <Loader2 className="w-4 h-4 animate-spin" />} Từ chối
                    </button>
                </div>
            </div>
        </div>
    );
}
