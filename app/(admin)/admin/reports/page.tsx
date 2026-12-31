'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Briefcase, Building2, ExternalLink, EyeOff, Flag, Loader2, Lock, MessageSquareQuote, X } from 'lucide-react';
import toast from 'react-hot-toast';
import apiClient from '@/lib/api-client';
import { ROUTES } from '@/constants/routes';
import { RowListSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';
import { useLoadState } from '@/hooks/useLoadState';

interface Report {
    id: string;
    target_type: 'job' | 'company' | 'review' | 'user' | 'system';
    target_id?: string;
    target_title?: string;
    target_status?: string;
    target_suspended?: boolean;
    target_company_id?: string;
    target_comment?: string | null;
    reason: string;
    description: string;
    reporter_email: string;
    reporter_user_id?: string | null;
    status: 'pending' | 'resolved' | 'rejected';
    admin_notes?: string;
    action_taken?: string;
    created_at: string;
    resolved_at?: string;
}

const STATUS_TABS = [
    { value: 'pending', label: 'Chờ xử lý' },
    { value: 'resolved', label: 'Đã xử lý' },
    { value: 'rejected', label: 'Đã bác bỏ' },
    { value: '', label: 'Tất cả' },
] as const;

const STATUS_BADGE: Record<Report['status'], { label: string; cls: string }> = {
    pending: { label: 'Chờ xử lý', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300' },
    resolved: { label: 'Đã xử lý', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' },
    rejected: { label: 'Đã bác bỏ', cls: 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300' },
};

const detail = (e: unknown, fallback: string) => {
    const d = (e as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
    return typeof d === 'string' ? d : fallback;
};

const formatDate = (value?: string) => value ? new Date(value).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '';

/** Báo cáo vi phạm tin tuyển dụng / công ty / đánh giá (P3, chốt 06/12): xem, xử lý hoặc bác bỏ, khóa tin, ẩn đánh giá. */
export default function AdminReportsPage() {
    const [reports, setReports] = useState<Report[]>([]);
    const { isLoading, setIsLoading, hasError, setHasError, attempt, retry } = useLoadState();
    const [status, setStatus] = useState<string>('pending');
    const [targetType, setTargetType] = useState<string>('');
    const [selected, setSelected] = useState<Report | null>(null);

    const load = useCallback(async () => {
        setIsLoading(true);
        setHasError(false);
        try {
            const params: Record<string, string> = {};
            if (status) params.status = status;
            if (targetType) params.target_type = targetType;
            const res = await apiClient.get('/admin/reports', { params });
            setReports(res.data?.data || []);
        } catch {
            setHasError(true);
        } finally {
            setIsLoading(false);
        }
    }, [status, targetType, setHasError, setIsLoading]);

    useEffect(() => { load(); }, [load, attempt]);

    const targetLink = (r: Report) => {
        if (!r.target_id) return null;
        if (r.target_type === 'job') return ROUTES.PUBLIC_JOB_DETAIL(r.target_id);
        if (r.target_type === 'company') return ROUTES.PUBLIC_COMPANY_DETAIL(r.target_id);
        if (r.target_type === 'review' && r.target_company_id) return ROUTES.PUBLIC_COMPANY_DETAIL(r.target_company_id);
        return null;
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-8">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight text-text flex items-center gap-3">
                    <Flag className="w-6 h-6 text-rose-600 dark:text-rose-400" /> Báo cáo vi phạm
                </h1>
                <p className="mt-1 text-sm text-text-muted">Báo cáo của người dùng về tin tuyển dụng, công ty và đánh giá công ty. Xử lý hoặc bác bỏ kèm ghi chú; có thể khóa tin hoặc ẩn đánh giá vi phạm.</p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex flex-wrap gap-2">
                    {STATUS_TABS.map(tab => (
                        <button key={tab.value} onClick={() => setStatus(tab.value)}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${status === tab.value ? 'bg-primary-600 text-white border-primary-600' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-primary-300'}`}>
                            {tab.label}
                        </button>
                    ))}
                </div>
                <select value={targetType} onChange={(e) => setTargetType(e.target.value)}
                    className="sm:ml-auto px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-white outline-none focus:border-primary-500">
                    <option value="">Mọi đối tượng</option>
                    <option value="job">Tin tuyển dụng</option>
                    <option value="company">Công ty</option>
                    <option value="review">Đánh giá công ty</option>
                </select>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                {isLoading ? (
                    <RowListSkeleton bare />
                ) : hasError ? (
                    <LoadError onRetry={retry} />
                ) : reports.length === 0 ? (
                    <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">Không có báo cáo nào.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">
                                <tr>
                                    <th className="px-5 py-3">Đối tượng</th>
                                    <th className="px-5 py-3">Lý do</th>
                                    <th className="px-5 py-3">Người báo cáo</th>
                                    <th className="px-5 py-3">Thời gian</th>
                                    <th className="px-5 py-3">Trạng thái</th>
                                    <th className="px-5 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {reports.map(r => {
                                    const link = targetLink(r);
                                    return (
                                        <tr key={r.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                                            <td className="px-5 py-4 max-w-xs">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    {r.target_type === 'company' ? <Building2 className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400" /> : r.target_type === 'review' ? <MessageSquareQuote className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400" /> : <Briefcase className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400" />}
                                                    <span className="font-semibold text-slate-800 dark:text-white truncate" title={r.target_title}>{r.target_title || '(Đã bị xóa)'}</span>
                                                    {link && <Link href={link} target="_blank" className="shrink-0 text-slate-500 dark:text-slate-400 hover:text-primary-600"><ExternalLink className="w-3.5 h-3.5" /></Link>}
                                                </div>
                                                {r.target_suspended && <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400"><Lock className="w-3 h-3" /> {r.target_type === 'review' ? 'Đã ẩn' : 'Đã khóa'}</span>}
                                            </td>
                                            <td className="px-5 py-4 max-w-xs">
                                                <p className="font-semibold text-slate-700 dark:text-slate-200">{r.reason}</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{r.description}</p>
                                            </td>
                                            <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                                                <span className="block max-w-48 truncate" title={r.reporter_email}>{r.reporter_email}</span>
                                                {!r.reporter_user_id && <span className="text-xs text-slate-500 dark:text-slate-400">Khách</span>}
                                            </td>
                                            <td className="px-5 py-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">{formatDate(r.created_at)}</td>
                                            <td className="px-5 py-4"><span className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap ${STATUS_BADGE[r.status]?.cls}`}>{STATUS_BADGE[r.status]?.label || r.status}</span></td>
                                            <td className="px-5 py-4 text-right">
                                                <button onClick={() => setSelected(r)} className="px-3 py-1.5 text-xs font-semibold text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-800 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-500/10 whitespace-nowrap">
                                                    {r.status === 'pending' ? 'Xử lý' : 'Xem'}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {selected && <ReportDetailModal report={selected} link={targetLink(selected)} onClose={() => setSelected(null)} onDone={() => { setSelected(null); load(); }} />}
        </div>
    );
}

function ReportDetailModal({ report, link, onClose, onDone }: {
    report: Report;
    link: string | null;
    onClose: () => void;
    onDone: () => void;
}) {
    const [notes, setNotes] = useState('');
    const [suspendJob, setSuspendJob] = useState(false);
    const [hideReview, setHideReview] = useState(false);
    const [busy, setBusy] = useState<'resolve' | 'reject' | null>(null);
    const isPending = report.status === 'pending';
    const canSuspend = isPending && report.target_type === 'job' && !!report.target_id && !report.target_suspended && !!report.target_title;
    const canHide = isPending && report.target_type === 'review' && !!report.target_id && !report.target_suspended && !!report.target_title;

    const submit = async (action: 'resolve' | 'reject') => {
        if (!notes.trim()) return toast.error('Vui lòng nhập ghi chú xử lý');
        setBusy(action);
        try {
            let actionTaken: string | undefined;
            if (action === 'resolve' && suspendJob && canSuspend) {
                await apiClient.patch(`/admin/moderation/jobs/${report.target_id}/suspend`, { reason: notes.trim() });
                actionTaken = 'Đã khóa tin tuyển dụng';
            }
            if (action === 'resolve' && hideReview && canHide) {
                await apiClient.patch(`/company-reviews/${report.target_id}/hide`, { reason: notes.trim() });
                actionTaken = 'Đã ẩn đánh giá';
            }
            await apiClient.patch(`/admin/reports/${report.id}/resolve`, { admin_notes: notes.trim(), action_taken: actionTaken }, { params: { action } });
            toast.success(action === 'resolve' ? 'Đã xử lý báo cáo' : 'Đã bác bỏ báo cáo');
            onDone();
        } catch (e) {
            toast.error(detail(e, 'Không cập nhật được báo cáo'));
        } finally {
            setBusy(null);
        }
    };

    const row = (label: string, value?: React.ReactNode) => value ? (
        <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</p>
            <div className="text-sm text-slate-700 dark:text-slate-200 mt-0.5 whitespace-pre-wrap break-words">{value}</div>
        </div>
    ) : null;

    return (
        <div className="fixed inset-0 bg-slate-900/60 z-90 flex items-center justify-center p-4" onClick={onClose}>
            <div onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-start justify-between gap-3 shrink-0">
                    <div className="min-w-0">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white">{report.target_type === 'company' ? 'Báo cáo công ty' : report.target_type === 'review' ? 'Báo cáo đánh giá công ty' : 'Báo cáo tin tuyển dụng'}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 truncate">{report.target_title || '(Đã bị xóa)'}</p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400"><X className="w-4 h-4" /></button>
                </div>

                <div className="p-6 space-y-4 overflow-y-auto custom-scrollbar">
                    {report.target_type === 'review' && row('Nội dung đánh giá', report.target_comment || '(Không có nhận xét)')}
                    {row('Lý do', report.reason)}
                    {row('Mô tả', report.description)}
                    {row('Người báo cáo', `${report.reporter_email}${report.reporter_user_id ? '' : ' (khách)'} · ${formatDate(report.created_at)}`)}
                    {link && row('Đối tượng', <Link href={link} target="_blank" className="text-primary-600 dark:text-primary-400 hover:underline inline-flex items-center gap-1">Mở trang công khai <ExternalLink className="w-3.5 h-3.5" /></Link>)}
                    {report.target_type === 'company' && isPending && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">Cần tạm ngưng công ty? Thực hiện ở <Link href={ROUTES.ADMIN_COMPANIES} className="text-primary-600 dark:text-primary-400 hover:underline">Quản lý công ty</Link> rồi quay lại ghi chú.</p>
                    )}

                    {isPending ? (
                        <>
                            <label className="block">
                                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Ghi chú xử lý <span className="text-rose-600 dark:text-rose-400">*</span></span>
                                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={2000}
                                    className="w-full mt-1.5 p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-white outline-none focus:border-primary-500 resize-none" />
                            </label>
                            {canSuspend && (
                                <label className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
                                    <input type="checkbox" className="mt-0.5 accent-rose-600" checked={suspendJob} onChange={(e) => setSuspendJob(e.target.checked)} />
                                    <span><b>Khóa tin tuyển dụng này</b> (đóng tin, ghi chú được dùng làm lý do khóa)</span>
                                </label>
                            )}
                            {canHide && (
                                <label className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
                                    <input type="checkbox" className="mt-0.5 accent-rose-600" checked={hideReview} onChange={(e) => setHideReview(e.target.checked)} />
                                    <span className="inline-flex items-start gap-1"><EyeOff className="w-4 h-4 mt-0.5 shrink-0" /> <span><b>Ẩn đánh giá này</b> (không hiện công khai, không tính vào điểm của công ty)</span></span>
                                </label>
                            )}
                        </>
                    ) : (
                        <>
                            {row('Ghi chú của Admin', report.admin_notes)}
                            {row('Hành động', report.action_taken)}
                            {row('Xử lý lúc', formatDate(report.resolved_at))}
                        </>
                    )}
                </div>

                {isPending && (
                    <div className="px-6 pb-6 pt-2 flex justify-end gap-2 shrink-0">
                        <button onClick={() => submit('reject')} disabled={!!busy} className="px-4 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center gap-2 disabled:opacity-60">
                            {busy === 'reject' && <Loader2 className="w-4 h-4 animate-spin" />} Bác bỏ
                        </button>
                        <button onClick={() => submit('resolve')} disabled={!!busy} className="px-4 py-2.5 text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-xl flex items-center gap-2 disabled:opacity-60">
                            {busy === 'resolve' && <Loader2 className="w-4 h-4 animate-spin" />} {suspendJob && canSuspend ? 'Khóa tin & xử lý' : hideReview && canHide ? 'Ẩn đánh giá & xử lý' : 'Đánh dấu đã xử lý'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
