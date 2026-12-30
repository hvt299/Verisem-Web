'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { systemService } from '@/features/system/system.service';
import { companyService } from '@/features/company/company.service';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

import PublicHeader from '@/components/layout/PublicHeader';
import HeroSection from '@/components/landing/HeroSection';
import CompanyMarquee from '@/components/landing/CompanyMarquee';
import FeaturesSection from '@/components/landing/FeaturesSection';
import StatsSection from '@/components/landing/StatsSection';
import HotJobsSection from '@/components/landing/HotJobsSection';
import LatestJobsSection from '@/components/landing/LatestJobsSection';
import WorkflowSection from '@/components/landing/WorkflowSection';
import FaqSection from '@/components/landing/FaqSection';
import BottomCTA from '@/components/landing/BottomCTA';
import PublicFooter from '@/components/layout/PublicFooter';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';

export default function LandingClient() {
    const router = useRouter();
    const { t } = useTranslation();
    const { isAuthenticated, user } = useAuthStore();

    const [uniqueCompanies, setUniqueCompanies] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isScrolled, setIsScrolled] = useState(false);

    const [searchQuery, setSearchQuery] = useState('');
    const [filters, setFilters] = useState({
        location: '', workMode: '', jobLevel: '', employmentType: '',
        salaryRange: '', experienceRange: '', isHot: false,
        skills: [] as string[], company: '', industry: '', education: ''
    });

    const [filterOptions, setFilterOptions] = useState({
        locations: [] as any[], workModes: [] as string[], jobLevels: [] as string[], employmentTypes: [] as string[], skills: [] as string[], companies: [] as string[], industries: [] as string[], educations: [] as string[]
    });

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                // Hot and latest jobs are fetched page by page by their own sections (P3-1d);
                // the hero only needs locations, and the strip needs the verified companies.
                const [locationsRes, companiesRes] = await Promise.all([
                    systemService.getLocations(),
                    companyService.getPublicCompanies(),
                ]);

                setUniqueCompanies(companiesRes);

                setFilterOptions({
                    locations: locationsRes,
                    workModes: [],
                    jobLevels: [],
                    employmentTypes: [],
                    skills: [],
                    companies: [],
                    industries: [],
                    educations: [],
                });
            } catch (error) {
                console.error('Landing initial data error:', error);
                toast.error(t('landing.toast_system_error', undefined, 'Không thể tải dữ liệu hệ thống'));
            } finally {
                setIsLoading(false);
            }
        };

        fetchInitialData();
    }, []);

    const handleSelectCompany = (companyName: string) => {
        router.push(`${ROUTES.PUBLIC_JOBS}?company=${encodeURIComponent(companyName)}`);
    };

    return (
        <>
            <PublicHeader isScrolled={isScrolled} isAuthenticated={isAuthenticated} user={user} />
            <HeroSection searchQuery={searchQuery} setSearchQuery={setSearchQuery} filters={filters} setFilters={setFilters} filterOptions={filterOptions} />
            <CompanyMarquee companies={uniqueCompanies} onSelectCompany={handleSelectCompany} />
            <div className="mx-auto w-full max-w-7xl space-y-14 px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
                <HotJobsSection />
                <LatestJobsSection />
            </div>
            <FeaturesSection />
            <WorkflowSection />
            <StatsSection />
            <FaqSection />
            <BottomCTA />
            <PublicFooter />
        </>
    );
}