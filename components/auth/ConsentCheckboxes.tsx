import Link from 'next/link';
import { UserRole } from '@/types';
import { useTranslation } from '@/store/useLanguageStore';

/** What the user ticked at sign-up; one flag per purpose (Law 91/2025/QH15, Article 9). Sent to the API as is. */
export interface SignupConsent {
    terms_accepted: boolean;
    privacy_accepted: boolean;
    /** Asked of candidates only: their CV content is analysed by AI services abroad. */
    ai_transfer_accepted?: boolean;
    /** Asked of HR owners only, optional. */
    marketing_consent?: boolean;
}

export const NO_CONSENT: SignupConsent = { terms_accepted: false, privacy_accepted: false };

/** Only the flags that the role was asked about: a box ticked before switching role is dropped. */
export const consentForRole = (value: SignupConsent, role: UserRole): SignupConsent => ({
    terms_accepted: value.terms_accepted,
    privacy_accepted: value.privacy_accepted,
    ...(role === UserRole.APPLICANT && { ai_transfer_accepted: !!value.ai_transfer_accepted }),
    ...(role === UserRole.HR_OWNER && { marketing_consent: !!value.marketing_consent }),
});

export const hasRequiredConsent = (value: SignupConsent, role: UserRole): boolean =>
    value.terms_accepted && value.privacy_accepted && (role !== UserRole.APPLICANT || !!value.ai_transfer_accepted);

interface ConsentCheckboxesProps {
    role: UserRole;
    value: SignupConsent;
    onChange: (value: SignupConsent) => void;
}

export default function ConsentCheckboxes({ role, value, onChange }: ConsentCheckboxesProps) {
    const { t } = useTranslation();
    // New tab: following the link must not lose the half-filled form.
    const link = (href: string, label: string) => (
        <Link href={href} target="_blank" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">{label}</Link>
    );
    const row = (key: keyof SignupConsent, text: React.ReactNode) => (
        <label key={key} className="flex items-start gap-3 cursor-pointer w-full">
            <input type="checkbox" checked={!!value[key]} onChange={(e) => onChange({ ...value, [key]: e.target.checked })}
                className="mt-1 w-4 h-4 shrink-0 rounded border-border-hover text-primary-600 dark:text-primary-400 focus:ring-primary-500 cursor-pointer" />
            <span className="text-sm text-text leading-relaxed">{text}</span>
        </label>
    );

    return (
        <div className="space-y-3">
            {row('terms_accepted', <>{t('auth.consent.terms')} {link('/terms', t('auth.register.terms_link'))}.</>)}
            {row('privacy_accepted', <>{t('auth.consent.privacy')} {link('/privacy', t('auth.register.privacy_link'))}.</>)}
            {role === UserRole.APPLICANT && row('ai_transfer_accepted', t('auth.consent.ai_transfer'))}
            {role === UserRole.HR_OWNER && row('marketing_consent', t('auth.consent.marketing'))}
        </div>
    );
}
