import { CompanyStatus } from '@/types';
import { localized } from '@/lib/i18n-label';
import { CheckCircle, Shield, XCircle, Ban, HelpCircle } from 'lucide-react';

export const COMPANY_SIZES = [
    localized({ value: '1-50' }, 'common.options.company_sizes.s1_50', '1-50 nhân sự'),
    localized({ value: '51-200' }, 'common.options.company_sizes.s51_200', '51-200 nhân sự'),
    localized({ value: '201-1000' }, 'common.options.company_sizes.s201_1000', '201-1000 nhân sự'),
    localized({ value: '1000+' }, 'common.options.company_sizes.s1000_plus', 'Hơn 1000 nhân sự')
];

export const COMPANY_STATUS_CONFIG: Record<string, any> = {
    [CompanyStatus.VERIFIED]: localized({
        color: 'bg-success-100 text-success-700 dark:bg-success-500/10 dark:text-success-400',
        icon: CheckCircle
    }, 'common.options.company_status.verified', 'Đã xác minh'),
    [CompanyStatus.PENDING_VERIFICATION]: localized({
        color: 'bg-warning-100 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400',
        icon: Shield
    }, 'common.options.company_status.pending', 'Đang chờ duyệt'),
    [CompanyStatus.REJECTED]: localized({
        color: 'bg-error-100 text-error-700 dark:bg-error-500/10 dark:text-error-400',
        icon: XCircle
    }, 'common.options.company_status.rejected', 'Bị từ chối'),
    [CompanyStatus.SUSPENDED]: localized({
        color: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
        icon: Ban
    }, 'common.options.company_status.suspended', 'Tạm khóa'),
    'default': localized({
        color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
        icon: HelpCircle
    }, 'common.options.company_status.unknown', 'Không xác định')
};