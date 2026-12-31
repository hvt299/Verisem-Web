'use client';

import { Search, Globe, Users } from 'lucide-react';
import { COMPANY_SIZES } from '@/constants/company.constants';
import { companyService } from '@/features/company/company.service';
import AddressFields from '@/components/pickers/AddressFields';
import IndustryPicker from '@/components/pickers/IndustryPicker';
import { LocationDetail } from '@/types';
import toast from 'react-hot-toast';
import { useTranslation } from '@/store/useLanguageStore';
import dynamic from 'next/dynamic';

const RichTextEditor = dynamic(() => import('@/components/shared/RichTextEditor'), {
    ssr: false,
    loading: () => <div className="h-52 bg-input-bg border border-input-border animate-pulse rounded-button" />
});

export interface HrInfoState {
    companyName: string;
    taxCode: string;
    industries: string[];
    size: string;
    location: LocationDetail;
    website: string;
    description: string;
    license_file_url?: string;
}

export const DEFAULT_HR_INFO: HrInfoState = {
    companyName: '',
    taxCode: '',
    industries: [],
    size: '',
    website: '',
    description: '',
    location: {
        country: 'Việt Nam',
        version: 'new',
        province_code: '',
        district_code: '',
        ward_code: '',
        street_address: ''
    }
};

interface HrEnterpriseFormProps {
    hrInfo: HrInfoState;
    setHrInfo: React.Dispatch<React.SetStateAction<HrInfoState>>;
}

export default function HrEnterpriseForm({ hrInfo, setHrInfo }: HrEnterpriseFormProps) {
    const { t } = useTranslation();
    const handleLookupTax = async () => {
        if (!hrInfo.taxCode.trim()) return toast.error(t('auth.hr_form.tax_required'));
        const loadingToast = toast.loading(t('auth.hr_form.tax_lookup_loading'));
        try {
            const res = await companyService.lookupTax(hrInfo.taxCode);
            const actualData = res?.data?.data || res?.data || res;

            const companyName = actualData.company_name || actualData.name || '';
            const rawAddress = actualData.address || '';

            if (!companyName) throw new Error(t('auth.hr_form.tax_lookup_no_name'));

            let newLocation = { ...hrInfo.location, street_address: rawAddress };

            if (actualData.structured_location) {
                newLocation = {
                    ...hrInfo.location,
                    ...actualData.structured_location,
                    country: 'Việt Nam'
                };
            }

            setHrInfo(prev => ({
                ...prev,
                companyName: companyName,
                location: newLocation
            }));

            toast.success(t('auth.hr_form.tax_lookup_success'), { id: loadingToast });
        } catch (e: any) {
            toast.error(e.message || e.response?.data?.detail || t('auth.hr_form.tax_lookup_not_found'), { id: loadingToast });
        }
    };

    return (
        <div className="grid grid-cols-1 gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-semibold text-text mb-1.5">{t('auth.hr_form.tax_code', undefined, 'Mã số thuế')} <span className="text-error-500 dark:text-error-400">*</span></label>
                    <div className="flex gap-2">
                        <input
                            type="text" required
                            value={hrInfo.taxCode}
                            onChange={e => setHrInfo({ ...hrInfo, taxCode: e.target.value })}
                            className="min-w-0 flex-1 px-4 py-2.5 rounded-button bg-input-bg border border-input-border text-sm outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-input-focus text-text transition-all placeholder-text-subtle"
                            placeholder="VD: 0312..."
                        />
                        <button
                            type="button"
                            onClick={handleLookupTax}
                            className="px-4 bg-button-primary-bg hover:bg-button-primary-hover text-button-primary-text rounded-button shrink-0 transition-colors shadow-sm flex items-center justify-center"
                        >
                            <Search className="w-4 h-4" />
                        </button>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-semibold text-text mb-1.5">{t('auth.hr_form.company_name', undefined, 'Tên Công ty')} <span className="text-error-500 dark:text-error-400">*</span></label>
                    <input
                        type="text" required
                        value={hrInfo.companyName}
                        onChange={e => setHrInfo({ ...hrInfo, companyName: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-button bg-input-bg border border-input-border text-sm outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-input-focus text-text transition-all placeholder-text-subtle"
                        placeholder={t('auth.hr_form.company_name_placeholder', undefined, 'Tên doanh nghiệp')}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-semibold text-text mb-1.5">{t('auth.hr_form.industry_label', undefined, 'Ngành nghề (Tối đa 3)')} <span className="text-error-500 dark:text-error-400">*</span></label>
                    <IndustryPicker multiple max={3} placeholder={t('pickers.industry.choose_field')} value={hrInfo.industries || []} onChange={industries => setHrInfo(prev => ({ ...prev, industries }))} />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-text mb-1.5">{t('auth.hr_form.size_label', undefined, 'Quy mô')} <span className="text-error-500 dark:text-error-400">*</span></label>
                    <div className="relative">
                        <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle w-4 h-4" />
                        <select
                            value={hrInfo.size}
                            onChange={e => setHrInfo({ ...hrInfo, size: e.target.value })}
                            className="w-full pl-9 pr-3 py-2.5 rounded-button bg-input-bg border border-input-border text-sm outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-input-focus text-text appearance-none transition-all cursor-pointer"
                        >
                            <option value="">{t('auth.hr_form.size_placeholder', undefined, 'Chọn quy mô')}</option>
                            {COMPANY_SIZES.map(size => (
                                <option key={size.value} value={size.value}>{size.label}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* MODULE ĐỊA ĐIỂM CHUẨN */}
            <div className="space-y-3 pt-4 mt-2 border-t border-border">
                <AddressFields
                    idPrefix="enterprise"
                    title={<h3 className="text-sm font-semibold text-text">{t('auth.hr_form.location_label', undefined, 'Trụ sở kinh doanh')}</h3>}
                    value={hrInfo.location} streetPlaceholder={t('auth.hr_form.address_placeholder_vn')}
                    onChange={patch => setHrInfo(prev => ({ ...prev, location: { ...prev.location, ...patch } }))}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-semibold text-text mb-1.5">{t('auth.hr_form.website_label', undefined, 'Website (Tùy chọn)')}</label>
                    <div className="relative">
                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle w-4 h-4" />
                        <input
                            type="url"
                            value={hrInfo.website}
                            onChange={e => setHrInfo({ ...hrInfo, website: e.target.value })}
                            className="w-full pl-9 pr-3 py-2.5 rounded-button bg-input-bg border border-input-border text-sm outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-input-focus text-text transition-all placeholder-text-subtle"
                            placeholder="https://www.company.com"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-semibold text-text mb-1.5">{t('auth.hr_form.license_label', undefined, 'Giấy phép kinh doanh (Tùy chọn)')}</label>
                    <input
                        type="text"
                        value={hrInfo.license_file_url || ''}
                        onChange={e => setHrInfo({ ...hrInfo, license_file_url: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-button bg-input-bg border border-input-border text-sm outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-input-focus text-text transition-all placeholder-text-subtle"
                        placeholder={t('auth.hr_form.license_placeholder', undefined, 'Link tới giấy ĐKKD hoặc tài liệu xác minh...')}
                    />
                    <p className="text-xs text-text-subtle mt-1.5">{t('auth.hr_form.license_hint', undefined, 'Cung cấp tài liệu giúp Admin duyệt tài khoản nhanh hơn.')}</p>
                </div>
            </div>

            <div className="mt-4">
                <label className="block text-sm font-semibold text-text mb-1.5">{t('auth.hr_form.description_label', undefined, 'Mô tả tổng quan (Tùy chọn)')}</label>
                <div className="rounded-button overflow-hidden border border-input-border">
                    <RichTextEditor
                        value={hrInfo.description}
                        onChange={val => setHrInfo({ ...hrInfo, description: val })}
                        placeholder={t('auth.hr_form.description_placeholder', undefined, 'Mô tả tóm tắt về tầm nhìn, sứ mệnh...')}
                    />
                </div>
            </div>
        </div>
    );
}