'use client';

import StatStrip from '@/components/ui/StatStrip';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';

export default function QuickStatsCards({ applications }: { applications: any[] }) {
    const { t } = useTranslation();
    const count = (statuses: string[]) => applications.filter(a => statuses.includes(a.status?.toLowerCase())).length;

    return (
        <StatStrip stats={[
            { label: t('applicant.overview.stats.applied'), value: applications.length, href: ROUTES.APPLICANT_APPLICATIONS },
            { label: t('applicant.overview.stats.pending'), value: count(['new', 'reviewing']), href: ROUTES.APPLICANT_APPLICATIONS },
            { label: t('applicant.overview.stats.shortlisted'), value: count(['interview', 'interviewing', 'offered', 'hired']), href: ROUTES.APPLICANT_APPLICATIONS },
            { label: t('applicant.overview.stats.closed'), value: count(['rejected', 'withdrawn', 'expired']), href: ROUTES.APPLICANT_APPLICATIONS },
        ]} />
    );
}
