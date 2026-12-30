import { DoNotContactBadge } from '@/components/contact/DoNotContact';
import type { Onboarding } from '@/features/contact/contact.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { UserRole } from '@/types';
import { formatDate } from '@/utils/format';

/** Offer waiting for the Owner, result of the hire, "do not contact": the same in the list and on the board. */
export default function ApplicationBadges({ cv, onOpenOffer }: { cv: any; onOpenOffer: (cv: any) => void }) {
    const { t } = useTranslation();
    const isOwner = useAuthStore(s => s.user?.role) === UserRole.HR_OWNER;
    const work: Onboarding | undefined = cv.onboarding;
    const missing = work?.documents?.filter(d => !d.done).length;
    const badge = 'rounded border border-border px-1.5 py-0.5 text-text';
    return (
        <>
            {cv.offer_request && (
                <button type="button" onClick={(e) => { e.stopPropagation(); onOpenOffer(cv); }} className="wrap-break-word max-w-full rounded border border-warning-500 px-1.5 py-0.5 text-left text-warning-700 underline-offset-2 hover:underline dark:text-warning-500">
                    {cv.offer_request.status === 'returned' ? t('contact.approval.returned', { reason: cv.offer_request.reason }) : t(isOwner ? 'contact.approval.badge_owner' : 'contact.approval.badge')}
                </button>
            )}
            {work?.result && <span className={badge} title={work.note || undefined}>{work.probation_result ? t(`contact.onboarding.probation.${work.probation_result}`) : t(`contact.onboarding.${work.result}`)}</span>}
            {!!missing && <span className={badge}>{t('contact.onboarding.missing', { count: missing })}</span>}
            {cv.anonymize_at && <span className={badge} title={t('contact.retention.badge_hint')}>{t('contact.retention.badge', { date: formatDate(cv.anonymize_at) })}</span>}
            <DoNotContactBadge label={cv.do_not_contact} />
        </>
    );
}
