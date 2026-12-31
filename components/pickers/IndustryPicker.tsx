'use client';

import OptionPicker, { type OptionPickerProps } from './OptionPicker';
import { GROUPED_INDUSTRIES } from '@/constants/job.constants';
import { useTranslation } from '@/store/useLanguageStore';

/** The one way to choose an industry, in searches and in forms. */
export default function IndustryPicker({ label, placeholder, ...props }: Omit<OptionPickerProps, 'groups' | 'label' | 'placeholder'> & { label?: string; placeholder?: string }) {
    const { t } = useTranslation();
    return (
        <OptionPicker
            {...props} label={label || t('pickers.industry.label')} placeholder={placeholder || t('pickers.industry.all')} searchPlaceholder={t('pickers.industry.search')}
            groups={GROUPED_INDUSTRIES.map(group => ({ label: group.label, options: group.options.map(o => ({ value: o.value, label: o.label })) }))}
        />
    );
}
