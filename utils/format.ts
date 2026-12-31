import { SalaryRange } from '@/types';
import { tr, currentLocale } from '@/lib/i18n-label';

export const parseCurrency = (val: string): number => {
    const number = val.replace(/\D/g, '');
    return number ? Number(number) : 0;
};

export const formatCurrency = (val: number): string =>
    new Intl.NumberFormat('vi-VN').format(val);

export const formatSalaryRange = (salary?: SalaryRange, lang: 'VI' | 'EN' = 'VI'): string => {
    if (salary?.min_salary == null) return lang === 'EN' ? 'Negotiable' : 'Thỏa thuận';

    const symbols: Record<string, string> = {
        VND: '₫',
        USD: '$',
    };

    const formatShort = (value: number) => {
        if (lang === 'EN') {
            if (value >= 1_000_000_000)
                return `${Number((value / 1_000_000_000).toFixed(1))}B`;

            if (value >= 1_000_000)
                return `${Number((value / 1_000_000).toFixed(1))}M`;

            return formatCurrency(value);
        }

        if (value >= 1_000_000_000)
            return `${Number((value / 1_000_000_000).toFixed(1))}Tỷ`;

        if (value >= 1_000_000)
            return `${Number((value / 1_000_000).toFixed(1))}Tr`;

        return formatCurrency(value);
    };

    let min = salary.min_salary;
    let max = salary.max_salary;

    if (max != null && max < min) {
        [min, max] = [max, min];
    }

    const curr = symbols[salary.currency] ?? salary.currency;

    if (max == null) {
        return lang === 'EN' ? `From ${formatShort(min)}${curr}` : `Từ ${formatShort(min)}${curr}`;
    }

    if (min === max) {
        return `${formatShort(min)}${curr}`;
    }

    return `${formatShort(min)} - ${formatShort(max)}${curr}`;
};

export const formatDate = (dateString?: string | Date): string => {
    if (!dateString) return tr('common.format.not_updated');

    const date = new Date(dateString);
    return Number.isNaN(date.getTime())
        ? tr('common.format.invalid_date')
        : date.toLocaleDateString(currentLocale());
};

export const formatDateTimeGMT7 = (
    dateString?: string | Date
): string => {
    if (!dateString) return tr('common.format.not_updated');

    const value =
        dateString instanceof Date
            ? dateString
            : new Date(
                /Z$|[+-]\d{2}:\d{2}$/.test(dateString)
                    ? dateString
                    : `${dateString}Z`
            );

    if (Number.isNaN(value.getTime())) {
        return tr('common.format.invalid_date');
    }

    return new Intl.DateTimeFormat(currentLocale(), {
        timeZone: 'Asia/Ho_Chi_Minh',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    }).format(value);
};

/** 'T2, 05/01/2027, 14:00' in the UI language. */
export const formatDateTimeShort = (value: string | Date): string =>
    new Date(value).toLocaleString(currentLocale(), { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const formatOverviewDate = (date: Date): string =>
    date.toLocaleDateString(currentLocale(), {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

export const getPasswordStrength = (pass: string) => {
    let score = 0;

    if (!pass)
        return { score, color: 'bg-border dark:bg-slate-700', label: '' };

    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 1)
        return { score, color: 'bg-error-500', label: tr('common.format.password_weak') };

    if (score === 2)
        return { score, color: 'bg-warning-500', label: tr('common.format.password_medium') };

    return { score, color: 'bg-success-500', label: tr('common.format.password_strong') };
};

/** A deadline this close is "closing soon": the filter of /jobs and the countdown on the cards. */
export const DEADLINE_SOON_DAYS = 14;

export const isDeadlineSoon = (deadline?: string | Date): boolean => {
    const left = deadline ? new Date(deadline).getTime() - Date.now() : -1;
    return left >= 0 && left <= DEADLINE_SOON_DAYS * 86_400_000;
};

export const getDeadlineCountdown = (deadline?: string | Date, lang: 'VI' | 'EN' = 'VI'): string => {
    if (!deadline) return lang === 'EN' ? 'No deadline' : 'Không thời hạn';

    const diff = new Date(deadline).getTime() - Date.now();
    if (diff < 0) return lang === 'EN' ? 'Expired' : 'Đã hết hạn';

    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return lang === 'EN' ? 'Expires today' : 'Hết hạn hôm nay';
    return lang === 'EN' ? `${days} days left` : `Còn ${days} ngày`;
};

export const formatSubscriptionDate = (date?: string) => {
    if (!date) return tr('common.format.forever');

    return new Date(date).toLocaleDateString(currentLocale());
};

/** "31/01". Written by hand: the browser gives "31-01" for Vietnamese when there is no year. */
export const formatDayMonth = (value: string | Date): string => {
    const date = new Date(value);
    return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}`;
};
