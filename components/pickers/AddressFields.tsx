'use client';

import type { ReactNode } from 'react';
import OptionPicker from './OptionPicker';
import { inputClass, labelClass } from '@/components/ui/Dialog';
import { useProvinces, useSubAreas } from '@/hooks/useAreas';
import { provinceToday } from '@/lib/areas';
import type { LocationDetail } from '@/types';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';

const VIETNAM = 'Việt Nam';
const ABROAD = 'Nước ngoài';
const NO_WARD = { ward_code: '', ward_name: '', full_address_snapshot: '' };
const NO_DISTRICT = { district_code: '', district_name: '', ...NO_WARD };

/** One address: country, province, (district,) ward and street. The same block in every form. */
export default function AddressFields({ value, onChange, title, idPrefix = 'location', streetPlaceholder }: {
    value?: Partial<LocationDetail> | null;
    onChange: (patch: Partial<LocationDetail>) => void;
    title?: ReactNode;
    idPrefix?: string;
    streetPlaceholder?: string;
}) {
    const { t } = useTranslation();
    const { provinces, isLoading } = useProvinces();
    const country = value?.country || VIETNAM;
    const inVietnam = country === VIETNAM;
    const code = value?.province_code || '';
    // Addresses saved before the switch carry no version: the name tells which province the code meant.
    const isOldAddress = !value?.version && !!code && provinces.length > 0 && !provinces.some(p => p.version === 'new' && p.code === code && (!value?.province_name || p.name === value.province_name));
    const version = value?.version === 'old' || isOldAddress ? 'old' : 'new';
    const districts = useSubAreas(inVietnam && version === 'old' ? code : null, 'old');
    const wards = useSubAreas(inVietnam ? (version === 'old' ? value?.district_code : code) : null, version);

    const options = (units: { code: string; name: string }[]) => [{ options: units.map(u => ({ value: u.code, label: u.name })) }];
    const shown = provinces.filter(p => p.version === version);
    const setProvince = (next: string) => onChange({ version, province_code: next, province_name: shown.find(p => p.code === next)?.name || '', ...NO_DISTRICT });
    const switchVersion = () => {
        const next = version === 'old' ? 'new' : 'old';
        const kept = next === 'new' ? provinceToday(code) : code;
        onChange({ version: next, province_code: kept, province_name: provinces.find(p => p.version === next && p.code === kept)?.name || '', ...NO_DISTRICT });
    };
    const street = (id: string, label: string, placeholder: string) => (
        <div className={cn(inVietnam && version === 'old' && 'sm:col-span-2')}>
            <label htmlFor={id} className={labelClass}>{label}</label>
            <input id={id} type="text" value={value?.street_address || ''} placeholder={placeholder} onChange={e => onChange({ street_address: e.target.value })} className={cn(inputClass, 'min-h-11 rounded-xl border-input-border bg-input-bg px-3.5')} />
        </div>
    );

    return (
        <div className="space-y-4">
            {title}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor={`${idPrefix}-country`} className={labelClass}>{t('pickers.address.country')}</label>
                    <OptionPicker
                        id={`${idPrefix}-country`} label={t('pickers.address.country')} clearable={false} placeholder={t('pickers.address.vietnam')} value={[country]}
                        groups={[{ options: [{ value: VIETNAM, label: t('pickers.address.vietnam') }, { value: ABROAD, label: t('pickers.address.abroad') }] }]}
                        onChange={([next]) => next !== country && onChange({ country: next, province_code: '', province_name: '', ...NO_DISTRICT })}
                    />
                </div>
                {inVietnam ? (
                    <>
                        <div>
                            <label htmlFor={`${idPrefix}-province`} className={labelClass}>{t('pickers.address.province')}</label>
                            <OptionPicker
                                id={`${idPrefix}-province`} label={t('pickers.address.province')} clearable={false} placeholder={t('pickers.address.choose_province')} searchPlaceholder={t('pickers.location.search')}
                                groups={options(shown)} value={code ? [code] : []} savedText={value?.province_name || undefined} isLoading={isLoading} onChange={([next]) => next !== code && setProvince(next)}
                            />
                        </div>
                        {version === 'old' && (
                            <div>
                                <label htmlFor={`${idPrefix}-district`} className={labelClass}>{t('pickers.address.district')}</label>
                                <OptionPicker
                                    id={`${idPrefix}-district`} label={t('pickers.address.district')} clearable={false} placeholder={value?.district_name || t('pickers.address.choose_district')} searchPlaceholder={t('pickers.address.search_district')}
                                    groups={options(districts.units)} value={value?.district_code ? [value.district_code] : []} savedText={value?.district_name || undefined} isLoading={districts.isLoading} disabled={!code}
                                    onChange={([next]) => next !== value?.district_code && onChange({ version, district_code: next, district_name: districts.units.find(u => u.code === next)?.name || '', ...NO_WARD })}
                                />
                            </div>
                        )}
                        <div>
                            <label htmlFor={`${idPrefix}-ward`} className={labelClass}>{t('pickers.address.ward')}</label>
                            <OptionPicker
                                id={`${idPrefix}-ward`} label={t('pickers.address.ward')} placeholder={t('pickers.address.choose_ward')} searchPlaceholder={t('pickers.address.search_ward')}
                                groups={options(wards.units)} value={value?.ward_code ? [value.ward_code] : []} savedText={value?.ward_name || undefined} isLoading={wards.isLoading} disabled={version === 'old' ? !value?.district_code : !code}
                                onChange={([next]) => onChange({ version, ward_code: next || '', ward_name: wards.units.find(u => u.code === next)?.name || '', full_address_snapshot: '' })}
                            />
                        </div>
                        {street(`${idPrefix}-street`, t('pickers.address.street'), streetPlaceholder || t('pickers.address.street_placeholder'))}
                    </>
                ) : street(`${idPrefix}-street`, t('pickers.address.foreign'), t('pickers.address.foreign_placeholder'))}
            </div>
            {inVietnam && (
                <button type="button" onClick={switchVersion} className="rounded text-xs font-semibold text-primary-700 underline-offset-4 hover:underline dark:text-primary-300">
                    {t(version === 'new' ? 'pickers.address.use_old' : 'pickers.address.use_new')}
                </button>
            )}
        </div>
    );
}
