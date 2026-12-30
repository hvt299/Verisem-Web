'use client';

import { useState, useEffect, useRef } from 'react';
import { X, Copy, Download, Loader2, CheckCircle2, FlaskConical } from 'lucide-react';
import toast from 'react-hot-toast';
import { subscriptionService } from '@/features/subscription/subscription.service';
import { useTranslation } from '@/store/useLanguageStore';
import { currentLocale } from '@/lib/i18n-label';

interface CheckoutModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    checkoutData: any;
}

// Bật nút giả lập thanh toán cho môi trường Dev/Test (Backend cũng phải bật ENABLE_PAYMENT_SIMULATION)
const IS_PAYMENT_SIMULATION_ENABLED = process.env.NEXT_PUBLIC_ENABLE_PAYMENT_SIMULATION === 'true';
const DEFAULT_TTL_SECONDS = 600;

const getSecondsLeft = (expiresAt?: string) => {
    if (!expiresAt) return DEFAULT_TTL_SECONDS;
    return Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
};

export default function CheckoutModal({ isOpen, onClose, onSuccess, checkoutData }: CheckoutModalProps) {
    const { t } = useTranslation();
    const [timeLeft, setTimeLeft] = useState(DEFAULT_TTL_SECONDS);
    const [isDownloading, setIsDownloading] = useState(false);
    const [isSimulating, setIsSimulating] = useState(false);

    // Giữ callback mới nhất trong ref để effect không bị chạy lại (reset timer) mỗi khi component cha re-render
    const onCloseRef = useRef(onClose);
    const onSuccessRef = useRef(onSuccess);
    useEffect(() => {
        onCloseRef.current = onClose;
        onSuccessRef.current = onSuccess;
    });

    const orderCode: string | undefined = checkoutData?.order_code;
    const expiresAt: string | undefined = checkoutData?.expires_at;

    // Đếm ngược theo expires_at của đơn hàng (server)
    useEffect(() => {
        if (!isOpen || !orderCode) return;
        setTimeLeft(getSecondsLeft(expiresAt));

        const timer = setInterval(() => {
            const secondsLeft = getSecondsLeft(expiresAt);
            setTimeLeft(secondsLeft);
            if (secondsLeft <= 0) {
                clearInterval(timer);
                toast.error(t('billing.checkout.timeout'));
                onCloseRef.current();
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [isOpen, orderCode, expiresAt, t]);

    // Polling: Kiểm tra trạng thái đơn hàng mỗi 5 giây
    useEffect(() => {
        if (!isOpen || !orderCode) return;

        const pollTimer = setInterval(async () => {
            try {
                const res = await subscriptionService.getOrder(orderCode);
                if (res.data?.status === 'paid') {
                    clearInterval(pollTimer);
                    toast.success(t('billing.checkout.paid'));
                    onSuccessRef.current();
                }
            } catch (error) {
                console.error("Lỗi khi kiểm tra giao dịch:", error);
            }
        }, 5000);

        return () => clearInterval(pollTimer);
    }, [isOpen, orderCode, t]);

    if (!isOpen || !checkoutData) return null;

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const handleCopy = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        toast.success(t('billing.checkout.copied', { label }));
    };

    const handleDownloadQR = async () => {
        try {
            setIsDownloading(true);
            const response = await fetch(checkoutData.qr_url);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `QR_Thanh_Toan_${checkoutData.transfer_content}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            toast.error(t('billing.checkout.qr_download_error'));
        } finally {
            setIsDownloading(false);
        }
    };

    const handleSimulatePayment = async () => {
        try {
            setIsSimulating(true);
            await subscriptionService.simulatePayment(checkoutData.order_code);
            toast.success(t('billing.checkout.simulated_paid'));
            onSuccess();
        } catch (error: any) {
            toast.error(error.response?.data?.detail || t('billing.checkout.simulate_error'));
        } finally {
            setIsSimulating(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/60 z-200 flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">

                {/* Header */}
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white">{t('billing.checkout.title')}</h3>
                    <div className="flex items-center gap-4">
                        <span className="text-rose-600 dark:text-rose-400 font-mono font-semibold text-lg bg-rose-50 dark:bg-rose-500/10 px-3 py-1 rounded-lg">
                            {formatTime(timeLeft)}
                        </span>
                        <button onClick={onClose} className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-white dark:bg-slate-800 rounded-xl transition-colors border border-slate-200 dark:border-slate-700 shadow-sm">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Body (2 Cột) */}
                <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">

                    {/* Cột Trái: QR Code */}
                    <div className="flex flex-col items-center">
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 text-center">
                            {t('billing.checkout.way1')} <span className="text-primary-600 dark:text-primary-400">{t('billing.checkout.way1_highlight')}</span>
                        </p>
                        <div className="w-64 h-64 bg-white border border-slate-200 p-2 rounded-2xl shadow-sm relative mb-6">
                            <img src={checkoutData.qr_url} alt="VietQR" className="w-full h-full object-contain rounded-xl" />
                        </div>
                        <button
                            onClick={handleDownloadQR}
                            disabled={isDownloading}
                            className="flex items-center gap-2 px-6 py-2.5 bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/50 font-semibold rounded-xl transition-colors text-sm"
                        >
                            {isDownloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                            {t('billing.checkout.download_qr')}
                        </button>

                        <div className="mt-6 flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                            {t('billing.checkout.status')} <Loader2 className="w-4 h-4 animate-spin text-primary-500 dark:text-primary-400" /> <span className="animate-pulse">{t('billing.checkout.waiting')}</span>
                        </div>

                        {IS_PAYMENT_SIMULATION_ENABLED && checkoutData.order_code && (
                            <button
                                onClick={handleSimulatePayment}
                                disabled={isSimulating}
                                className="mt-4 flex items-center gap-2 px-4 py-2 border border-dashed border-amber-400 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/10 hover:bg-amber-100 dark:hover:bg-amber-900/20 font-semibold rounded-xl transition-colors text-xs disabled:opacity-50"
                            >
                                {isSimulating ? <Loader2 className="w-4 h-4 animate-spin" /> : <FlaskConical className="w-4 h-4" />}
                                {t('billing.checkout.simulate')}
                            </button>
                        )}
                    </div>

                    {/* Cột Phải: Chuyển khoản thủ công */}
                    <div className="flex flex-col">
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 text-center md:text-left">
                            {t('billing.checkout.way2')} <span className="text-primary-600 dark:text-primary-400">{t('billing.checkout.way2_highlight')}</span>
                        </p>

                        <div className="bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
                            <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-700/50">
                                <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">{t('billing.checkout.bank')}</span>
                                <span className="text-sm font-semibold text-slate-800 dark:text-white">{checkoutData.bank_name}</span>
                            </div>

                            <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-700/50">
                                <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">{t('billing.checkout.beneficiary')}</span>
                                <span className="text-sm font-semibold text-slate-800 dark:text-white">{checkoutData.account_name}</span>
                            </div>

                            <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-700/50">
                                <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">{t('billing.checkout.account_number')}</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-lg font-bold text-primary-600 dark:text-primary-400">{checkoutData.bank_account}</span>
                                    <button onClick={() => handleCopy(checkoutData.bank_account, t('billing.checkout.account_number'))} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-primary-600 bg-white dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
                                        <Copy className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>

                            <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-700/50">
                                <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">{t('billing.checkout.amount')}</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-lg font-bold text-slate-800 dark:text-white">{checkoutData.amount.toLocaleString(currentLocale())} ₫</span>
                                    <button onClick={() => handleCopy(checkoutData.amount.toString(), t('billing.checkout.amount'))} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-primary-600 bg-white dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
                                        <Copy className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>

                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">{t('billing.checkout.transfer_content')}</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20 px-2 py-1 rounded">{checkoutData.transfer_content}</span>
                                    <button onClick={() => handleCopy(checkoutData.transfer_content, t('billing.checkout.transfer_content'))} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-primary-600 bg-white dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
                                        <Copy className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/50 p-4 rounded-xl flex items-start gap-3">
                            <CheckCircle2 className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                            <p className="text-sm text-amber-800 dark:text-amber-400 font-medium">
                                {t('billing.checkout.note_before')}<strong className="font-bold">{checkoutData.transfer_content}</strong>{t('billing.checkout.note_after')}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}