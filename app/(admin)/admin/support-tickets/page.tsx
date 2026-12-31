'use client';

import OnQueryParam from '@/components/shared/OnQueryParam';
import { useState, useEffect } from 'react';
import { Search, Filter, Send, Clock, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import apiClient from '@/lib/api-client';
import { PageSkeleton, TableSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';
import { useLoadState } from '@/hooks/useLoadState';

export default function AdminSupportTicketsPage() {
    const [tickets, setTickets] = useState<any[]>([]);
    const { isLoading, setIsLoading, hasError, setHasError, attempt, retry } = useLoadState();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;
    
    const getVisiblePages = (current: number, total: number) => {
        if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
        if (current <= 3) return [1, 2, 3, 4, '...', total];
        if (current >= total - 2) return [1, '...', total - 3, total - 2, total - 1, total];
        return [1, '...', current - 1, current, current + 1, '...', total];
    };

    const [selectedTicket, setSelectedTicket] = useState<any>(null);
    const [isResolving, setIsResolving] = useState(false);
    const [replyMessage, setReplyMessage] = useState('');
    const [adminNotes, setAdminNotes] = useState('');
    const [updateStatus, setUpdateStatus] = useState('');

    useEffect(() => {
        fetchTickets();
    }, [attempt]);

    const fetchTickets = async () => {
        setIsLoading(true);
        try {
            const response = await apiClient.get('/admin/support-tickets');
            if (response.data && response.data.data) {
                setTickets(response.data.data);
            } else if (Array.isArray(response.data)) {
                setTickets(response.data);
            }
        } catch (error) {
            setHasError(true);
        } finally {
            setIsLoading(false);
        }
    };

    const handleResolveTicket = async () => {
        if (!selectedTicket) return;

        setIsResolving(true);
        try {
            const payload = {
                status: updateStatus || selectedTicket.status,
                admin_notes: adminNotes,
                reply_message: replyMessage
            };

            await apiClient.patch(`/admin/support-tickets/${selectedTicket.id || selectedTicket._id}/resolve`, payload);
            toast.success('Đã cập nhật yêu cầu hỗ trợ.');

            fetchTickets();
            setSelectedTicket(null);
        } catch (error: any) {
            toast.error(typeof error.response?.data?.detail === 'string' ? error.response.data.detail : 'Cập nhật yêu cầu thất bại.');
        } finally {
            setIsResolving(false);
        }
    };

    const openTicketModal = (ticket: any) => {
        setSelectedTicket(ticket);
        setReplyMessage('');
        setAdminNotes(ticket.admin_notes || '');
        setUpdateStatus(ticket.status);
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'open': return <span className="px-2.5 py-1 text-xs font-semibold bg-error-100 text-error-700 rounded-md dark:bg-error-500/15 dark:text-error-300">Mới</span>;
            case 'in_progress': return <span className="px-2.5 py-1 text-xs font-semibold bg-primary-100 text-primary-700 rounded-md dark:bg-primary-500/15 dark:text-primary-300">Đang xử lý</span>;
            case 'waiting_for_user': return <span className="px-2.5 py-1 text-xs font-semibold bg-warning-100 text-warning-700 rounded-md dark:bg-warning-500/15 dark:text-warning-300">Chờ KH phản hồi</span>;
            case 'resolved': return <span className="px-2.5 py-1 text-xs font-semibold bg-success-100 text-success-700 rounded-md dark:bg-success-500/15 dark:text-success-300">Đã giải quyết</span>;
            case 'closed': return <span className="px-2.5 py-1 text-xs font-semibold bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300 rounded-md">Đã đóng</span>;
            default: return <span className="px-2.5 py-1 text-xs font-semibold bg-slate-100 text-slate-700 rounded-md">{status}</span>;
        }
    };

    const getCategoryLabel = (category: string) => {
        switch (category) {
            case 'tech_bug': return 'Kỹ thuật / Lỗi';
            case 'billing': return 'Thanh toán';
            case 'kyc': return 'Xác thực KYC';
            case 'other': return 'Khác';
            default: return category;
        }
    };

    const filteredTickets = tickets.filter(t => {
        const matchSearch =
            (t.ticket_number && t.ticket_number.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (t.subject && t.subject.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (t.email && t.email.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchStatus = statusFilter === 'All' || t.status === statusFilter;
        const matchCategory = categoryFilter === 'All' || t.category === categoryFilter;

        return matchSearch && matchStatus && matchCategory;
    });

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter, categoryFilter]);

    const totalPages = Math.ceil(filteredTickets.length / pageSize);
    const paginatedTickets = filteredTickets.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    if (isLoading) return <PageSkeleton filters><TableSkeleton columns={6} /></PageSkeleton>;
    if (hasError) return <LoadError onRetry={retry} />;

    return (
        <div className="space-y-6 animate-in fade-in pb-8">
            <OnQueryParam name="q" onValue={setSearchTerm} />
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-text flex items-center gap-3">
                        Hỗ trợ người dùng
                    </h1>
                    <p className="mt-1 text-sm text-text-muted">Quản lý và phản hồi yêu cầu từ người dùng.</p>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Tìm theo mã ticket, email, chủ đề..."
                        className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-slate-700 dark:text-white text-sm font-medium focus:border-primary-500 shadow-sm"
                        data-page-search
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex flex-wrap sm:flex-nowrap gap-3 shrink-0">
                    <div className="relative min-w-48 flex-1">
                        <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 w-4 h-4" />
                        <select
                            className="w-full pl-10 pr-8 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-sm font-semibold text-slate-600 dark:text-slate-300 appearance-none shadow-sm cursor-pointer"
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                        >
                            <option value="All">Tất cả chủ đề</option>
                            <option value="tech_bug">Kỹ thuật</option>
                            <option value="billing">Thanh toán</option>
                            <option value="kyc">KYC</option>
                            <option value="other">Khác</option>
                        </select>
                    </div>
                    <div className="relative min-w-48 flex-1">
                        <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 w-4 h-4" />
                        <select
                            className="w-full pl-10 pr-8 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-sm font-semibold text-slate-600 dark:text-slate-300 appearance-none shadow-sm cursor-pointer"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="All">Tất cả trạng thái</option>
                            <option value="open">Mới</option>
                            <option value="in_progress">Đang xử lý</option>
                            <option value="waiting_for_user">Chờ phản hồi</option>
                            <option value="resolved">Đã giải quyết</option>
                            <option value="closed">Đã đóng</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* ĐẾM SỐ LƯỢNG */}
            <div className="flex items-center justify-between mt-2 mb-4 px-2">
                <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Đã tìm thấy <span className="text-primary-600 dark:text-primary-400 font-semibold">{filteredTickets.length}</span> yêu cầu
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 dark:bg-slate-900/50 text-xs text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-700">
                                <tr>
                                    <th className="p-5 pl-6">Mã / người gửi</th>
                                    <th className="p-5">Chủ đề</th>
                                    <th className="p-5">Ngày gửi</th>
                                    <th className="p-5">Trạng thái</th>
                                    <th className="p-5 pr-6 text-right">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                                {paginatedTickets.length > 0 ? paginatedTickets.map((t, index) => (
                                    <tr key={t.id || t._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer" onClick={() => openTicketModal(t)}>
                                        <td className="p-5 pl-6">
                                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}>
                                                <p className="font-semibold text-sm text-primary-600 dark:text-primary-400">#{t.ticket_number}</p>
                                            <p className="text-xs text-slate-800 dark:text-white font-medium mt-1">{t.full_name}</p>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400">{t.email}</p>
                                            </div>
                                        </td>
                                        <td className="p-5 max-w-75">
                                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}>
                                                <span className="inline-block px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[11px] font-semibold rounded mb-1">
                                                {getCategoryLabel(t.category)}
                                            </span>
                                            <p className="text-sm font-semibold text-slate-800 dark:text-white truncate" title={t.subject}>{t.subject}</p>
                                            </div>
                                        </td>
                                        <td className="p-5 text-sm font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}>
                                                {new Date(t.created_at).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })}
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}>
                                                {getStatusBadge(t.status)}
                                            </div>
                                        </td>
                                        <td className="p-5 pr-6 text-right">
                                            <div className="flex justify-end animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}>
                                                <button
                                                className="whitespace-nowrap px-3 py-1.5 bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 rounded-lg text-xs font-semibold transition-colors"
                                                onClick={(e) => { e.stopPropagation(); openTicketModal(t); }}
                                            >
                                                Xem & phản hồi
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={5} className="p-10 text-center text-slate-500 dark:text-slate-400 font-medium">
                                            Không tìm thấy yêu cầu hỗ trợ nào phù hợp.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                
                    {/* THÀNH PHẦN PHÂN TRANG */}
                    {totalPages > 1 && (
                        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between p-4 sm:p-6 border-t border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/20 mt-auto">
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                Hiển thị <span className="font-semibold text-slate-800 dark:text-white">{(currentPage - 1) * pageSize + 1}</span> đến <span className="font-semibold text-slate-800 dark:text-white">{Math.min(currentPage * pageSize, filteredTickets.length)}</span> kết quả
                            </p>
                            <div className="flex items-center gap-2">
                                <button aria-label="Trang trước" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-sm">
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                                <div className="flex items-center gap-1">
                                    {getVisiblePages(currentPage, totalPages).map((page, idx) => (
                                    <button 
                                        key={idx} 
                                        onClick={() => typeof page === 'number' && setCurrentPage(page)} 
                                        disabled={page === '...'}
                                        className={`w-9 h-9 rounded-lg text-sm font-semibold transition-colors ${page !== '...' ? 'shadow-sm' : ''} ${currentPage === page ? 'bg-primary-600 text-white' : page === '...' ? 'text-slate-500 bg-transparent cursor-default' : 'text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700'}`}>
                                        {page}
                                    </button>
                                ))}
                                </div>
                                <button aria-label="Trang sau" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-sm">
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>

            {/* MODAL CHI TIẾT TICKET */}
            {selectedTicket && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 animate-in fade-in">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl max-h-[90vh] shadow-2xl flex flex-col border border-slate-200 dark:border-slate-700 overflow-hidden" onClick={(e) => e.stopPropagation()}>

                        <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-start bg-slate-50 dark:bg-slate-900/50">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                                        #{selectedTicket.ticket_number} - {selectedTicket.subject}
                                    </h3>
                                    {getStatusBadge(selectedTicket.status)}
                                </div>
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    Từ: <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedTicket.full_name}</span> ({selectedTicket.email}) • {new Date(selectedTicket.created_at).toLocaleString('vi-VN')}
                                </p>
                            </div>
                            <button onClick={() => setSelectedTicket(null)} className="text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-2">
                                <span className="sr-only">Đóng</span>
                                &times;
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-8 custom-scrollbar">
                            <div className="space-y-6">
                                <div>
                                    <h4 className="text-sm font-semibold text-slate-800 dark:text-white mb-3 flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4 text-primary-500 dark:text-primary-400" /> Nội dung yêu cầu
                                    </h4>
                                    <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm whitespace-pre-wrap leading-relaxed shadow-inner">
                                        {selectedTicket.description}
                                    </div>
                                </div>

                                {selectedTicket.last_replied_at && (
                                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-xs font-semibold rounded-xl flex items-center gap-2">
                                        <Clock className="w-4 h-4" /> Đã phản hồi lần cuối: {new Date(selectedTicket.last_replied_at).toLocaleString('vi-VN')}
                                    </div>
                                )}
                            </div>

                            <div className="space-y-6 bg-slate-50/50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
                                <div>
                                    <label className="text-sm font-semibold text-slate-800 dark:text-white mb-2 flex items-center gap-2">
                                        Ghi chú nội bộ
                                    </label>
                                    <textarea
                                        value={adminNotes}
                                        onChange={(e) => setAdminNotes(e.target.value)}
                                        placeholder="Ghi chú nội bộ (Khách hàng không thấy)..."
                                        className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-primary-500 shadow-sm"
                                        rows={3}
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-semibold text-slate-800 dark:text-white mb-2 flex items-center gap-2">
                                        Phản hồi qua Email
                                    </label>
                                    <textarea
                                        value={replyMessage}
                                        onChange={(e) => setReplyMessage(e.target.value)}
                                        placeholder="Nhập nội dung email sẽ gửi cho khách hàng (Để trống nếu không gửi mail)..."
                                        className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-primary-500 shadow-sm"
                                        rows={5}
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-semibold text-slate-800 dark:text-white mb-2 flex items-center gap-2">
                                        Cập nhật trạng thái
                                    </label>
                                    <select
                                        value={updateStatus}
                                        onChange={(e) => setUpdateStatus(e.target.value)}
                                        className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold outline-none focus:border-primary-500 shadow-sm cursor-pointer"
                                    >
                                        <option value="open">Mới (Open)</option>
                                        <option value="in_progress">Đang xử lý (In Progress)</option>
                                        <option value="waiting_for_user">Chờ KH phản hồi (Waiting for User)</option>
                                        <option value="resolved">Đã giải quyết (Resolved)</option>
                                        <option value="closed">Đã đóng (Closed)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3">
                            <button onClick={() => setSelectedTicket(null)} className="px-6 py-2.5 font-semibold text-slate-500 dark:text-slate-400 text-sm hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors">
                                Hủy
                            </button>
                            <button
                                disabled={isResolving}
                                onClick={handleResolveTicket}
                                className="px-6 py-2.5 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 flex items-center gap-2 shadow-md transition-all disabled:opacity-70"
                            >
                                <Send className="w-4 h-4" /> {isResolving ? 'Đang cập nhật...' : 'Cập nhật & phản hồi'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
