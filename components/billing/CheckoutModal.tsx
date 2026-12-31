'use client';

import { useState, useEffect, useRef } from 'react';
import { Copy, Download, Loader2, FlaskConical } from 'lucide-react';
import toast from 'react-hot-toast';
import { subscriptionService } from '@/features/subscription/subscription.service';
import { useTranslation } from '@/store/useLanguageStore';
import Dialog, { btnSmall } from '@/components/ui/Dialog';
import { PriceLines, money } from '@/components/billing/PlanChangeDialog';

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
                } else if (res.data?.payment_issue) {
                    clearInterval(pollTimer);
                    toast.error(t('billing.checkout.held'), { duration: 8000 });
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

    const facts = [
        { key: 'bank', value: checkoutData.bank_name },
        { key: 'beneficiary', value: checkoutData.account_name },
        { key: 'account_number', value: checkoutData.bank_account, copy: true },
        { key: 'amount', value: money(checkoutData.amount), copy: true, raw: String(checkoutData.amount) },
        { key: 'transfer_content', value: checkoutData.transfer_content, copy: true },
    ];
    const change = checkoutData.change;

    return (
        <Dialog
            wide
            title={t('billing.checkout.title')}
            subtitle={<>{checkoutData.plan_name}. {t('billing.checkout.time_left')} <span className="font-semibold tabular-nums text-text">{formatTime(timeLeft)}</span></>}
            onClose={onClose}
        >
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <div className="flex flex-col items-center">
                    <h4 className="mb-4 text-center text-sm font-semibold text-text">{t('billing.checkout.scan')}</h4>
                    {/* White in both themes: a QR code needs it to be read. */}
                    <img src={checkoutData.qr_url} alt={t('billing.checkout.qr_alt')} className="h-64 w-64 rounded-lg border border-border bg-white object-contain p-2" />
                    <button type="button" onClick={handleDownloadQR} disabled={isDownloading} className={`${btnSmall} mt-4`}>
                        {isDownloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} {t('billing.checkout.download_qr')}
                    </button>
                    <p role="status" className="mt-4 flex items-center gap-2 text-sm text-text-muted"><Loader2 className="h-4 w-4 animate-spin" /> {t('billing.checkout.waiting')}</p>
                    {IS_PAYMENT_SIMULATION_ENABLED && checkoutData.order_code && (
                        <button type="button" onClick={handleSimulatePayment} disabled={isSimulating} className={`${btnSmall} mt-4 border-dashed`}>
                            {isSimulating ? <Loader2 className="h-4 w-4 animate-spin" /> : <FlaskConical className="h-4 w-4" />} {t('billing.checkout.simulate')}
                        </button>
                    )}
                </div>
                <div className="min-w-0">
                    {change?.credit > 0 && <div className="mb-5 rounded-lg border border-border p-4"><PriceLines quote={change} /></div>}
                    <h4 className="mb-2 text-sm font-semibold text-text">{t('billing.checkout.by_hand')}</h4>
                    <dl className="divide-y divide-border rounded-lg border border-border px-4 text-sm">
                        {facts.map(({ key, value, copy, raw }) => (
                            <div key={key} className="flex items-center justify-between gap-4 py-3">
                                <dt className="shrink-0 text-text-muted">{t(`billing.checkout.${key}`)}</dt>
                                <dd className="flex min-w-0 items-center gap-2 font-semibold text-text">
                                    <span className="wrap-anywhere text-right">{value}</span>
                                    {copy && (
                                        <button type="button" onClick={() => handleCopy(raw || value, t(`billing.checkout.${key}`))} aria-label={t('billing.checkout.copy', { label: t(`billing.checkout.${key}`) })} className="shrink-0 rounded-md border border-border p-1.5 text-text-muted transition-colors hover:border-border-hover hover:text-text">
                                            <Copy className="h-3.5 w-3.5" />
                                        </button>
                                    )}
                                </dd>
                            </div>
                        ))}
                    </dl>
                    <p className="mt-4 text-sm leading-relaxed text-text-muted">{t('billing.checkout.note_before')}<strong className="font-semibold text-text">{checkoutData.transfer_content}</strong>{t('billing.checkout.note_after')}</p>
                </div>
            </div>
        </Dialog>
    );
}
