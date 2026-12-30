import { Suspense, type ReactNode } from 'react';
import type { Metadata } from 'next';
import { pageMetadata, plainText, publicData, siteOrigin } from '@/lib/public-pages';
import type { Job } from '@/types';

type Params = Promise<{ id: string }>;

/** track=false: reading the job for a link preview is not a view of the job. */
const loadJob = async (params: Params) => publicData<Job & { created_at: string }>(`/jobs/public/${encodeURIComponent((await params).id)}?track=false`);

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
    const job = await loadJob(params);
    if (!job) return {};
    const facts = [job.company_name, job.location?.province_name].filter(Boolean).join(', ');
    return pageMetadata({
        title: job.title,
        description: plainText(`${facts}. ${job.description}`),
        path: `/jobs/${job.id}`,
        image: job.company_logo,
    });
}

const EMPLOYMENT: Record<string, string> = {
    'Full-time': 'FULL_TIME', 'Part-time': 'PART_TIME', Contract: 'CONTRACTOR', Freelance: 'CONTRACTOR', Internship: 'INTERN', Temporary: 'TEMPORARY',
};

/** The job as schema.org JobPosting, so search engines can list it as a job. */
async function JobPosting({ params }: { params: Params }) {
    const job = await loadJob(params);
    if (!job || job.status !== 'open' || (job.deadline && new Date(job.deadline).getTime() < Date.now())) return null;
    const origin = await siteOrigin();
    const { min_salary: min, max_salary: max, currency } = job.salary || {};
    const { country, province_name, district_name, ward_name, street_address } = job.location || {};
    const countryCode = !country || country === 'Việt Nam' ? 'VN' : country;
    const data = {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: job.title,
        description: [job.description, job.requirements, job.benefits].filter(Boolean).join('\n'),
        identifier: { '@type': 'PropertyValue', name: job.company_name, value: job.id },
        url: `${origin}/jobs/${job.id}`,
        datePosted: job.created_at,
        validThrough: job.deadline || undefined,
        employmentType: EMPLOYMENT[job.employment_type],
        totalJobOpenings: job.headcount || undefined,
        directApply: true,
        hiringOrganization: { '@type': 'Organization', name: job.company_name, sameAs: `${origin}/companies/${job.company_id}`, logo: job.company_logo || undefined },
        jobLocation: province_name || street_address ? {
            '@type': 'Place',
            address: {
                '@type': 'PostalAddress', streetAddress: street_address || undefined, addressLocality: ward_name || district_name || undefined,
                addressRegion: province_name || undefined, addressCountry: countryCode,
            },
        } : undefined,
        ...(job.work_mode === 'Remote' ? { jobLocationType: 'TELECOMMUTE', applicantLocationRequirements: { '@type': 'Country', name: countryCode } } : {}),
        baseSalary: min || max ? {
            '@type': 'MonetaryAmount', currency: currency || 'VND',
            value: { '@type': 'QuantitativeValue', minValue: min || undefined, maxValue: max || undefined, unitText: 'MONTH' },
        } : undefined,
    };
    // "<" is escaped so that a job text cannot close the script element.
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export default function JobLayout({ children, params }: { children: ReactNode; params: Params }) {
    return (
        <>
            <Suspense fallback={null}><JobPosting params={params} /></Suspense>
            {children}
        </>
    );
}
