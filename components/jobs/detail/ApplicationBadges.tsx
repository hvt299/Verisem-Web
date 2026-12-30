import { DoNotContactBadge } from '@/components/contact/DoNotContact';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { UserRole } from '@/types';

/** Offer waiting for the Owner, result of the hire, "do not contact": the same in the list and on the board. */
export default function ApplicationBadges({ cv, onOpenOffer }: { cv: any; onOpenOffer: (cv: any) => void }) {
    const { t } = useTranslation();
    const isOwner = useAuthStore(s => s.user?.role) === UserRole.HR_OWNER;
    return (
        <>
            {cv.offer_request && (
                <button type="button" onClick={(e) => { e.stopPropagation(); onOpenOffer(cv); }} className="wrap-break-word max-w-full rounded border border-warning-500 px-1.5 py-0.5 text-left text-warning-700 underline-offset-2 hover:underline dark:text-warning-500">
                    {cv.offer_request.status === 'returned' ? t('contact.approval.returned', { reason: cv.offer_request.reason }) : t(isOwner ? 'contact.approval.badge_owner' : 'contact.approval.badge')}
                </button>
            )}
            {cv.onboarding && <span className="rounded border border-border px-1.5 py-0.5 text-text" title={cv.onboarding.note || undefined}>{t(`contact.onboarding.${cv.onboarding.result}`)}</span>}
            <DoNotContactBadge label={cv.do_not_contact} />
        </>
    );
}
