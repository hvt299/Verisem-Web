'use client';

import { useState, useEffect } from 'react';
import { Building2, ChevronRight, Clock, Cookie, Cpu, Database, Globe, ListChecks, Share2, ShieldCheck, UserCog } from 'lucide-react';

import PublicHeader from '@/components/layout/PublicHeader';
import PageHero from '@/components/layout/PageHero';
import PublicFooter from '@/components/layout/PublicFooter';
import LegalSections, { legalSections } from '@/components/legal/LegalSections';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';

const ICONS = { controller: Building2, collection: Database, purposes: ListChecks, automated: Cpu, processors: Globe, sharing: Share2, retention: Clock, security: ShieldCheck, rights: UserCog, other: Cookie };

export default function PrivacyPolicyPage() {
    const { isAuthenticated, user } = useAuthStore();
    const { t, language } = useTranslation();
    const SECTIONS = legalSections('privacy', language);
    const [isScrolled, setIsScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState(SECTIONS[0].id);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Cập nhật mục lục khi cuộn trang
    useEffect(() => {
        const handleSpy = () => {
            const sections = SECTIONS.map(s => document.getElementById(s.id));
            const scrollPosition = window.scrollY + 200;

            for (let i = sections.length - 1; i >= 0; i--) {
                const section = sections[i];
                if (section && section.offsetTop <= scrollPosition) {
                    setActiveSection(SECTIONS[i].id);
                    break;
                }
            }
        };
        window.addEventListener('scroll', handleSpy);
        return () => window.removeEventListener('scroll', handleSpy);
    }, []);

    const scrollToSection = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            window.scrollTo({
                top: element.offsetTop - 120,
                behavior: 'smooth'
            });
        }
    };

    return (
        <div className="font-sans min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors duration-300">
            <PublicHeader isScrolled={isScrolled} isAuthenticated={isAuthenticated} user={user} />

            {/* Khối Hero Banner Tích hợp Background Image & Glows */}
            <PageHero
                title={`${t('public_pages.privacy.hero.title_prefix')} ${t('public_pages.privacy.hero.title_highlight')}`}
                description={t('public_pages.privacy.hero.desc', undefined, 'Cam kết minh bạch và bảo vệ tối đa dữ liệu hồ sơ cá nhân của người dùng trên nền tảng Verisem.')}
            />

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 relative z-10 flex flex-col lg:flex-row gap-10 lg:gap-12 items-start">
                {/* Mục lục bám dính */}
                <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-28">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
                        <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-4">{t('public_pages.privacy.toc_title', undefined, 'Mục lục tài liệu')}</h3>
                        <nav className="space-y-1">
                            {SECTIONS.map((section) => {
                                const Icon = ICONS[section.id as keyof typeof ICONS];
                                const isActive = activeSection === section.id;
                                return (
                                    <button
                                        key={section.id}
                                        onClick={() => scrollToSection(section.id)}
                                        className={`w-full flex items-center justify-between text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${isActive
                                            ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/60 shadow-2xs'
                                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white border border-transparent'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500'}`} />
                                            <span>{section.title}</span>
                                        </div>
                                        {isActive && <ChevronRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </aside>

                {/* Nội dung chi tiết */}
                <div className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 md:p-12 shadow-xs space-y-16 text-slate-700 dark:text-slate-300 leading-relaxed font-medium">

                    <LegalSections sections={SECTIONS} icons={ICONS} />

                </div>
            </main>

            <PublicFooter />
        </div>
    );
}