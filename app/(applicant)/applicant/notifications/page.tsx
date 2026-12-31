'use client';

import { EmptyState } from '@/components/ui/EmptyState';
import { useState, useEffect } from 'react';
import { CheckCircle2, Trash2, Clock, Briefcase, ChevronLeft, ChevronRight, Search, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { notificationPath, useOpenNotification } from '@/hooks/useOpenNotification';
import { useAuthStore } from '@/store/useAuthStore';
import { Notification, NotificationReadStatus, ApplicationStatus, NotificationType, UserRole } from '@/types';
import { applicationService } from '@/features/application/application.service';
import { NOTIFICATION_CONFIG, APPLICATION_STATUS_CONFIG } from "@/constants/application.constants";
import { useTranslation } from '@/store/useLanguageStore';
import { currentLocale } from '@/lib/i18n-label';
import { PageSkeleton, RowListSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';
import { useLoadState } from '@/hooks/useLoadState';

export default function NotificationsPage() {
    const { t } = useTranslation();
    const { user, isAuthenticated, loading } = useAuthStore();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const { isLoading, setIsLoading, hasError, setHasError, attempt, retry } = useLoadState();

    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    const isApplicant = user?.role === UserRole.APPLICANT;

    useEffect(() => {
        if (!isAuthenticated || !isApplicant) {
            setIsLoading(false);
            return;
        }
        applicationService.getMyNotifications()
            .then(data => setNotifications(data))
            .catch(() => setHasError(true))
            .finally(() => setIsLoading(false));
    }, [isAuthenticated, isApplicant, attempt, setHasError, setIsLoading]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const markAsRead = async (id: string) => {
        try {
            await applicationService.markNotificationAsRead(id);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, status: NotificationReadStatus.READ } : n));
        } catch {
            toast.error(t('applicant.notifications.update_error'));
        }
    };

    const openNotification = useOpenNotification(markAsRead);

    const markAllAsRead = async () => {
        try {
            await applicationService.markAllNotificationsAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, status: NotificationReadStatus.READ })));
            toast.success(t('applicant.notifications.all_read'));
        } catch {
            toast.error(t('applicant.notifications.update_error'));
        }
    };

    const deleteNotification = async (id: string) => {
        try {
            await applicationService.deleteNotification(id);
            setNotifications(prev => prev.filter(n => n.id !== id));
            toast.success(t('common.notifications.deleted'));
        } catch {
            toast.error(t('common.notifications.delete_error'));
        }
    };

    if (loading || isLoading) return <PageSkeleton filters><RowListSkeleton items={8} avatar /></PageSkeleton>;
    if (hasError) return <LoadError onRetry={retry} />;

    const filtered = notifications.filter(n =>
        n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        n.job_title_snapshot?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const paginatedNotifs = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const totalPages = Math.ceil(filtered.length / pageSize);
    const unreadCount = notifications.filter(n => n.status === NotificationReadStatus.UNREAD).length;

    return (
        <div className="space-y-6 animate-in fade-in pb-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-text flex items-center gap-3">
                        {t('applicant.notifications.title')}
                        {unreadCount > 0 && (
                            <span className="shrink-0 whitespace-nowrap rounded-full bg-primary-50 px-2.5 py-0.5 text-xs text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">
                                {t('applicant.notifications.unread', { count: unreadCount })}
                            </span>
                        )}
                    </h1>
                    <p className="mt-1 text-sm text-text-muted">{t('applicant.notifications.subtitle')}</p>
                </div>
                {unreadCount > 0 && (
                    <button onClick={markAllAsRead} className="px-5 py-2.5 bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors shrink-0">
                        <CheckCircle2 className="w-4 h-4" /> {t('applicant.notifications.mark_all')}
                    </button>
                )}
            </div>

            {/* Search */}
            {notifications.length > 0 && (
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder={t('applicant.notifications.search')}
                        className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-slate-700 dark:text-white text-sm font-medium focus:border-primary-500 transition-colors shadow-sm"
                        data-page-search
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            )}

            {/* Danh sách */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
                <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
                    {paginatedNotifs.map(notification => {
                        const notifConfig = NOTIFICATION_CONFIG[notification.type as NotificationType] || NOTIFICATION_CONFIG[NotificationType.INFO];
                        const IconComponent = notifConfig.icon;

                        return (
                            <div key={notification.id} onClick={openNotification(notification)} className={`p-5 md:p-6 transition-all ${notificationPath(notification) ? 'cursor-pointer' : ''} duration-200 border-l-4 ${notification.status === NotificationReadStatus.UNREAD ? 'bg-primary-50/30 dark:bg-primary-500/5 border-l-primary-500 hover:bg-primary-50 dark:hover:bg-primary-500/10' : 'border-l-transparent hover:bg-slate-50 dark:hover:bg-slate-800/30'}`}>
                                <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
                                    <div className="flex items-start gap-4">
                                        <div className={`p-3 rounded-2xl ${notifConfig.color} shrink-0`}>
                                            <IconComponent className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-slate-800 dark:text-white md:text-lg">
                                                {notificationPath(notification) ? <Link href={notificationPath(notification)!} className="hover:text-primary-600 dark:hover:text-primary-400">{notification.title}</Link> : notification.title}
                                            </h4>
                                            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{notification.message}</p>

                                            <div className="flex flex-wrap items-center gap-3 mt-3">
                                                {notification.job_title_snapshot && (
                                                    <span className="text-[11px] font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-500/10 px-2.5 py-1 rounded-md flex items-center gap-1.5">
                                                        <Briefcase className="w-3.5 h-3.5" /> {notification.job_title_snapshot}
                                                    </span>
                                                )}
                                                {notification.application_status_snapshot && (
                                                    <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-md flex items-center gap-1.5 ${APPLICATION_STATUS_CONFIG[notification.application_status_snapshot as ApplicationStatus]?.color || 'bg-slate-100 text-slate-600'}`}>
                                                        <RefreshCw className="w-3.5 h-3.5" /> {t(`common.application_status.${notification.application_status_snapshot}`, undefined, APPLICATION_STATUS_CONFIG[notification.application_status_snapshot as ApplicationStatus]?.label)}
                                                    </span>
                                                )}
                                                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                                    <Clock className="w-3.5 h-3.5" /> {new Date(notification.created_at).toLocaleString(currentLocale())}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 pl-14 md:pl-0">
                                        {notification.status === NotificationReadStatus.UNREAD && (
                                            <button onClick={() => markAsRead(notification.id)} className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-primary-500 hover:text-primary-600 rounded-lg text-xs font-semibold transition-all shadow-sm">
                                                {t('common.notifications.mark_read')}
                                            </button>
                                        )}
                                        <button onClick={() => deleteNotification(notification.id)} className="p-2 text-slate-500 dark:text-slate-400 hover:text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10 rounded-lg transition-colors">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {filtered.length === 0 && (
                    <EmptyState compact art="inbox" title={t('applicant.notifications.empty')} />
                )}

                {/* Phân trang */}
                {totalPages > 1 && (
                    <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between p-4 sm:p-6 border-t border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/20">
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                            {t('applicant.common.showing')} <span className="font-semibold text-slate-800 dark:text-white">{(currentPage - 1) * pageSize + 1}</span> {t('applicant.common.to')} <span className="font-semibold text-slate-800 dark:text-white">{Math.min(currentPage * pageSize, filtered.length)}</span> {t('applicant.common.results')}
                        </p>
                        <div className="flex items-center gap-2">
                            <button aria-label={t('common.a11y.prev')} onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-sm"><ChevronLeft className="w-5 h-5" /></button>
                            <div className="flex items-center gap-1">
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                    <button key={page} onClick={() => setCurrentPage(page)} className={`w-9 h-9 rounded-lg text-sm font-semibold transition-colors shadow-sm ${currentPage === page ? 'bg-primary-600 text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-white hover:border-slate-200'}`}>{page}</button>
                                ))}
                            </div>
                            <button aria-label={t('common.a11y.next')} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-sm"><ChevronRight className="w-5 h-5" /></button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}