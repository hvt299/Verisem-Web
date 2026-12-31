'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { BadgeCheck, Flag, Loader2, Pencil, Star, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import apiClient from '@/lib/api-client';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { currentLocale } from '@/lib/i18n-label';
import { UserRole } from '@/types';
import ReportModal from '@/components/modals/ReportModal';
import { RowListSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';
import { useLoadState } from '@/hooks/useLoadState';

interface Review {
    id: string;
    rating: number;
    comment?: string | null;
    created_at: string;
    updated_at?: string;
    reply?: { content: string; replied_at: string } | null;
    is_mine: boolean;
}

interface Summary {
    avg_rating: number;
    review_count: number;
    distribution: Record<string, number>;
}

const PAGE = 5;

const detail = (e: unknown) => {
    const d = (e as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
    return typeof d === 'string' ? d : null;
};

function Stars({ value, size = 'w-4 h-4' }: { value: number; size?: string }) {
    return (
        <span className="inline-flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map(i => (
                <Star key={i} className={`${size} ${i <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-400'}`} />
            ))}
        </span>
    );
}

/**
 * Đánh giá công ty (P3, chốt 06/12): chỉ ứng viên đã phỏng vấn hoặc đã nhận kết quả tuyển dụng
 * của công ty mới viết được; hiển thị ẩn danh; Owner trả lời công khai nhưng không xóa được;
 * đánh giá sai phạm thì báo cáo cho Admin.
 */
export default function CompanyReviews({ companyId, onSummary }: {
    companyId: string;
    onSummary?: (summary: Summary) => void;
}) {
    const { t } = useTranslation();
    const { isAuthenticated, user } = useAuthStore();
    const isApplicant = isAuthenticated && user?.role === UserRole.APPLICANT;
    const isOwner = isAuthenticated && user?.role === UserRole.HR_OWNER && user?.company_id === companyId;

    const [reviews, setReviews] = useState<Review[]>([]);
    const [summary, setSummary] = useState<Summary | null>(null);
    const { isLoading, setIsLoading, hasError, setHasError, attempt, retry } = useLoadState();
    const [visible, setVisible] = useState(PAGE);
    const [eligible, setEligible] = useState(false);
    const [mine, setMine] = useState<Review | null>(null);
    const [editing, setEditing] = useState(false);
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [comment, setComment] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [replyFor, setReplyFor] = useState<{ id: string; value: string } | null>(null);
    const [reportId, setReportId] = useState<string | null>(null);
    const onSummaryRef = useRef(onSummary);
    useEffect(() => { onSummaryRef.current = onSummary; }, [onSummary]);

    const load = useCallback(async () => {
        try {
            const res = await apiClient.get(`/company-reviews/company/${companyId}`);
            setReviews(res.data?.data || []);
            setSummary(res.data?.summary || null);
            if (res.data?.summary) onSummaryRef.current?.(res.data.summary);
            if (isApplicant) {
                const me = await apiClient.get(`/company-reviews/company/${companyId}/me`);
                setEligible(!!me.data?.eligible);
                setMine(me.data?.review || null);
            }
        } catch {
            setHasError(true); // the rest of the company page stays
        } finally {
            setIsLoading(false);
        }
    }, [companyId, isApplicant, setHasError, setIsLoading]);

    useEffect(() => { load(); }, [load, attempt]);

    const startEdit = () => {
        setRating(mine?.rating || 0);
        setComment(mine?.comment || '');
        setEditing(true);
    };

    const save = async () => {
        if (!rating) return toast.error(t('companies.reviews.pick_rating', undefined, 'Vui lòng chọn số sao'));
        setIsSaving(true);
        try {
            await apiClient.put(`/company-reviews/company/${companyId}/me`, { rating, comment: comment.trim() || null });
            toast.success(t('companies.reviews.saved', undefined, 'Đã lưu đánh giá'));
            setEditing(false);
            await load();
        } catch (e) {
            toast.error(detail(e) || t('companies.reviews.error', undefined, 'Không lưu được đánh giá'));
        } finally {
            setIsSaving(false);
        }
    };

    const remove = async () => {
        if (!window.confirm(t('companies.reviews.delete_confirm', undefined, 'Xóa đánh giá của bạn?'))) return;
        try {
            await apiClient.delete(`/company-reviews/company/${companyId}/me`);
            toast.success(t('companies.reviews.deleted', undefined, 'Đã xóa đánh giá'));
            setMine(null);
            await load();
        } catch (e) {
            toast.error(detail(e) || t('companies.reviews.error', undefined, 'Không lưu được đánh giá'));
        }
    };

    const saveReply = async () => {
        if (!replyFor) return;
        try {
            await apiClient.put(`/company-reviews/${replyFor.id}/reply`, { content: replyFor.value.trim() || null });
            toast.success(t('companies.reviews.reply_saved', undefined, 'Đã lưu phản hồi'));
            setReplyFor(null);
            await load();
        } catch (e) {
            toast.error(detail(e) || t('companies.reviews.error', undefined, 'Không lưu được'));
        }
    };

    const formatDate = (value: string) => new Date(value).toLocaleDateString(currentLocale(), { day: '2-digit', month: '2-digit', year: 'numeric' });
    const count = summary?.review_count || 0;
    const box = 'w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-white outline-none focus:border-primary-500 resize-none';

    return (
        <section className="p-6 md:p-8 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl dark:shadow-black/10">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="min-w-0">
                    <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white">{t('companies.reviews.title', undefined, 'Đánh giá từ ứng viên')}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t('companies.reviews.subtitle', undefined, '')}</p>
                </div>
            </div>

            {isLoading ? (
                <RowListSkeleton bare items={3} avatar />
            ) : hasError ? (
                <LoadError compact onRetry={retry} />
            ) : (
                <div className="pt-5 space-y-6">
                    {count > 0 && summary && (
                        <div className="flex flex-col sm:flex-row gap-6 sm:items-center">
                            <div className="text-center sm:w-36 shrink-0">
                                <p className="text-4xl font-bold text-slate-900 dark:text-white">{summary.avg_rating.toFixed(1)}</p>
                                <Stars value={summary.avg_rating} />
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('companies.reviews.count', { count }, `${count} đánh giá`)}</p>
                            </div>
                            <div className="flex-1 space-y-1.5">
                                {[5, 4, 3, 2, 1].map(star => {
                                    const n = summary.distribution[String(star)] || 0;
                                    return (
                                        <div key={star} className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                            <span className="w-6 text-right font-semibold">{star}★</span>
                                            <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                                <div className="h-full bg-amber-400 rounded-full" style={{ width: `${count ? (n / count) * 100 : 0}%` }} />
                                            </div>
                                            <span className="w-6">{n}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {isApplicant && (eligible || mine) && (
                        editing || (!mine && eligible) ? (
                            <div className="p-4 rounded-2xl border border-primary-100 dark:border-primary-900/50 bg-primary-50/40 dark:bg-primary-500/5 space-y-3">
                                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{mine ? t('companies.reviews.edit', undefined, 'Sửa đánh giá') : t('companies.reviews.write', undefined, 'Viết đánh giá')}</p>
                                <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
                                    {[1, 2, 3, 4, 5].map(i => (
                                        <button key={i} type="button" onClick={() => setRating(i)} onMouseEnter={() => setHover(i)} aria-label={`${i}`}>
                                            <Star className={`w-7 h-7 transition-colors ${i <= (hover || rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-400'}`} />
                                        </button>
                                    ))}
                                </div>
                                <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} maxLength={2000}
                                    placeholder={t('companies.reviews.comment_placeholder', undefined, '')} className={box} />
                                <div className="flex justify-end gap-2">
                                    {mine && (
                                        <button type="button" onClick={() => setEditing(false)} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl">
                                            {t('companies.reviews.cancel', undefined, 'Hủy')}
                                        </button>
                                    )}
                                    <button type="button" onClick={save} disabled={isSaving} className="px-4 py-2 text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-xl flex items-center gap-2 disabled:opacity-60">
                                        {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                                        {t('companies.reviews.save', undefined, 'Gửi đánh giá')}
                                    </button>
                                </div>
                            </div>
                        ) : mine ? (
                            <div className="flex flex-wrap items-center gap-3 text-sm">
                                <span className="font-semibold text-slate-700 dark:text-slate-200">{t('companies.reviews.your_review', undefined, 'Đánh giá của bạn')}:</span>
                                <Stars value={mine.rating} />
                                <button type="button" onClick={startEdit} className="inline-flex items-center gap-1 text-primary-600 dark:text-primary-400 font-semibold"><Pencil className="w-3.5 h-3.5" /> {t('companies.reviews.edit', undefined, 'Sửa')}</button>
                                <button type="button" onClick={remove} className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold"><Trash2 className="w-3.5 h-3.5" /> {t('companies.reviews.delete', undefined, 'Xóa')}</button>
                            </div>
                        ) : null
                    )}

                    {!eligible && !mine && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-xl px-4 py-3">{t('companies.reviews.rule', undefined, '')}</p>
                    )}

                    {reviews.length === 0 ? (
                        <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">{t('companies.reviews.none', undefined, 'Chưa có đánh giá nào.')}</p>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {reviews.slice(0, visible).map(r => (
                                <article key={r.id} className="py-4 first:pt-0">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                            <Stars value={r.rating} />
                                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400" title={t('companies.reviews.verified_hint', undefined, '')}>
                                                <BadgeCheck className="w-3.5 h-3.5" /> {t('companies.reviews.verified', undefined, 'Ứng viên đã xác minh')}
                                            </span>
                                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                                {formatDate(r.created_at)}
                                                {r.updated_at && r.updated_at !== r.created_at && ` · ${t('companies.reviews.edited', undefined, 'đã sửa')}`}
                                            </span>
                                        </div>
                                        {!r.is_mine && !isOwner && (
                                            <button type="button" onClick={() => setReportId(r.id)} title={t('companies.reviews.report', undefined, 'Báo cáo đánh giá')}
                                                className="shrink-0 p-1.5 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10">
                                                <Flag className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                    </div>
                                    {r.comment && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap break-words">{r.comment}</p>}

                                    {r.reply && replyFor?.id !== r.id && (
                                        <div className="mt-3 ml-4 pl-4 border-l-2 border-primary-200 dark:border-primary-800">
                                            <p className="text-xs font-semibold text-primary-700 dark:text-primary-300">{t('companies.reviews.reply_label', undefined, 'Phản hồi từ công ty')}</p>
                                            <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap break-words">{r.reply.content}</p>
                                        </div>
                                    )}
                                    {isOwner && (
                                        replyFor?.id === r.id ? (
                                            <div className="mt-3 space-y-2">
                                                <textarea value={replyFor.value} onChange={(e) => setReplyFor({ id: r.id, value: e.target.value })} rows={2} maxLength={1000}
                                                    placeholder={t('companies.reviews.reply_placeholder', undefined, '')} className={box} />
                                                <div className="flex justify-end gap-2">
                                                    <button type="button" onClick={() => setReplyFor(null)} className="px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg">{t('companies.reviews.cancel', undefined, 'Hủy')}</button>
                                                    <button type="button" onClick={saveReply} className="px-3 py-1.5 text-xs font-semibold text-white bg-primary-600 rounded-lg">{t('companies.reviews.reply_save', undefined, 'Lưu phản hồi')}</button>
                                                </div>
                                            </div>
                                        ) : (
                                            <button type="button" onClick={() => setReplyFor({ id: r.id, value: r.reply?.content || '' })} className="mt-2 text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline">
                                                {t('companies.reviews.reply', undefined, 'Trả lời')}
                                            </button>
                                        )
                                    )}
                                </article>
                            ))}
                        </div>
                    )}

                    {reviews.length > visible && (
                        <button type="button" onClick={() => setVisible(v => v + PAGE)} className="w-full py-2.5 text-sm font-semibold text-primary-600 dark:text-primary-400 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800">
                            {t('companies.reviews.show_more', undefined, 'Xem thêm đánh giá')}
                        </button>
                    )}
                </div>
            )}

            {reportId && <ReportModal targetType="review" targetId={reportId} onClose={() => setReportId(null)} />}
        </section>
    );
}
