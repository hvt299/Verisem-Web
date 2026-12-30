'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/store/useLanguageStore';
import { X, ArrowRight } from 'lucide-react';
import { cn } from '@/utils/utils';

interface PromoBannerProps {
    variant?: 'ribbon' | 'sidebar' | 'right-rail';
    title?: string;
    description?: string;
    badge?: string;
    ctaText?: string;
    ctaLink?: string;
    onDismiss?: () => void;
    className?: string;
}

export default function PromoBanner({
    variant = 'ribbon',
    title,
    description,
    badge,
    ctaText,
    ctaLink = '/pricing',
    onDismiss,
    className = ''
}: PromoBannerProps) {
    const { t } = useTranslation();
    const [dismissed, setDismissed] = useState(false);

    const displayTitle = title || t('common.promo.pro_title', undefined, 'Nâng cấp Verisem – AI Mentor gợi ý sửa CV, chấm điểm độ khớp đến 100 lần mỗi ngày');
    const displayDescription = description || t('common.promo.pro_desc', undefined, 'Tối ưu hồ sơ năng lực theo tiêu chuẩn ATS quốc tế và nhận diện lỗ hổng kỹ năng trong 3 giây.');
    const displayBadge = badge || t('common.promo.sponsored', undefined, 'Được tài trợ');
    const displayCtaText = ctaText || t('common.promo.explore_now', undefined, 'Khám phá ngay');

    if (dismissed) return null;

    const handleClose = () => {
        setDismissed(true);
        if (onDismiss) onDismiss();
    };

    const badgeEl = <span className="text-xs font-semibold text-primary-700 dark:text-primary-300">{displayBadge}</span>;

    // One slim line above a list, can be closed
    if (variant === 'ribbon') {
        return (
            <div className={cn('flex flex-col gap-3 rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3.5 dark:border-primary-900 dark:bg-primary-900/30 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-5', className)}>
                <div className="min-w-0">
                    {badgeEl}
                    <p className="text-sm font-semibold text-text">{displayTitle}</p>
                    <p className="mt-0.5 text-sm text-text-muted">{displayDescription}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    <Link href={ctaLink} className="inline-flex items-center rounded-lg border border-primary-300 bg-surface px-4 py-2 text-sm font-semibold text-primary-700 transition-colors hover:border-primary-600 dark:border-primary-700 dark:text-primary-300">{displayCtaText}</Link>
                    <button type="button" onClick={handleClose} className="rounded-lg p-2 text-text-muted transition-colors hover:bg-primary-100 hover:text-text dark:hover:bg-primary-900" aria-label={t('common.promo.close_banner')}>
                        <X className="h-4 w-4" />
                    </button>
                </div>
            </div>
        );
    }

    // Side column of the job search and of a job
    return (
        <div className={cn('rounded-2xl border border-border bg-surface p-5', className)}>
            {badgeEl}
            <h4 className="mt-1 text-sm font-semibold leading-snug text-text">{displayTitle}</h4>
            <p className="mt-1.5 text-sm leading-relaxed text-text-muted">{displayDescription}</p>
            <Link href={ctaLink} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 underline-offset-4 hover:underline dark:text-primary-400">
                {displayCtaText} <ArrowRight className="h-4 w-4" />
            </Link>
        </div>
    );
}
