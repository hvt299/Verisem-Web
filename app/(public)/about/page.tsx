'use client';

import { useState, useEffect } from 'react';
import { Users, Zap, ShieldCheck, Code2 } from 'lucide-react';
import { systemService } from '@/features/system/system.service';

import Image from 'next/image';
import PublicHeader from '@/components/layout/PublicHeader';
import PageHero from '@/components/layout/PageHero';
import Counter from '@/components/ui/Counter';
import PublicFooter from '@/components/layout/PublicFooter';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';

const getCoreValues = (t: (path: string, params?: any, fallback?: string) => string) => [
    {
        icon: Zap,
        title: t('public_pages.about.values.speed_title', undefined, 'Tốc độ & Thực tiễn'),
        description: t('public_pages.about.values.speed_desc', undefined, 'Tự động hóa bóc tách và sơ loại hồ sơ bằng thuật toán NLP, giúp nhà tuyển dụng tiết kiệm hàng chục giờ sàng lọc thủ công mỗi đợt tuyển.')
    },
    {
        icon: ShieldCheck,
        title: t('public_pages.about.values.transparent_title', undefined, 'Minh bạch & Có cơ sở'),
        description: t('public_pages.about.values.transparent_desc', undefined, 'Mọi điểm số tương đồng đều được phân tích dựa trên sự đối soát trực tiếp giữa từ vựng kỹ năng, kinh nghiệm trong CV và mô tả yêu cầu trong JD.')
    },
    {
        icon: Code2,
        title: t('public_pages.about.values.technical_title', undefined, 'Kỹ thuật Chính xác'),
        description: t('public_pages.about.values.technical_desc', undefined, 'Không thổi phồng công nghệ viễn vông. Chúng tôi tập trung tối ưu thuật toán Vector Cosine Similarity và bộ từ điển kỹ năng chuẩn mực cho từng ngành.')
    },
    {
        icon: Users,
        title: t('public_pages.about.values.user_first_title', undefined, 'Hỗ trợ Người dùng Thực'),
        description: t('public_pages.about.values.user_first_desc', undefined, 'Công nghệ đóng vai trò trợ lý đắc lực giúp ứng viên tự nhận diện lỗ hổng kỹ năng và giúp nhà tuyển dụng tìm thấy ứng viên tiềm năng một cách khách quan.')
    }
];

export default function AboutPage() {
    const { isAuthenticated, user } = useAuthStore();
    const { t } = useTranslation();
    const coreValues = getCoreValues(t);
    const [isScrolled, setIsScrolled] = useState(false);
    const [sysStats, setSysStats] = useState({ candidates: 0, companies: 0, success_rate: 0 });

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);

        systemService.getStatistics().then(data => {
            setSysStats({
                candidates: data.total_candidates || 0,
                companies: data.total_companies || 0,
                success_rate: data.success_rate || 0
            });
        }).catch(console.error);

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="font-sans min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors duration-300">
            <PublicHeader isScrolled={isScrolled} isAuthenticated={isAuthenticated} user={user} />

            {/* Khối Hero Banner Tích hợp Background Image & Glows */}
            <PageHero
                title={`${t('public_pages.about.hero.title_prefix')} ${t('public_pages.about.hero.title_brand')}`}
                description={t('public_pages.about.hero.desc', undefined, 'Ứng dụng xử lý ngôn ngữ tự nhiên (NLP) và toán học vector vào tuyển dụng thực tế, kết nối ứng viên và doanh nghiệp một cách minh bạch, hiệu quả.')}
                photo={{ src: '/images/team.jpg', alt: t('public_pages.photos.team') }}
            />

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 relative z-10 space-y-20">

                {/* Section: Câu chuyện phát triển */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div className="space-y-6">
                        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
                            {t('public_pages.about.story.title', undefined, 'Xây dựng từ bài toán thực tế của tuyển dụng')}
                        </h2>
                        <div className="space-y-4 text-slate-600 dark:text-slate-400 leading-relaxed font-medium text-sm sm:text-base">
                            <p>{t('public_pages.about.story.p1', undefined, 'Trong thực tế tuyển dụng, các nhà tuyển dụng thường phải đối mặt với hàng trăm tệp CV ở đủ định dạng khác nhau. Việc lọc thủ công vừa tốn thời gian, vừa dễ bỏ sót các ứng viên tiềm năng chỉ vì từ ngữ mô tả không hoàn toàn khớp từng chữ với mô tả công việc (JD).')}</p>
                            <p>{t('public_pages.about.story.p2', undefined, 'Về phía người tìm việc, việc nộp hồ sơ mà không biết mức độ tương thích kỹ năng của bản thân với yêu cầu doanh nghiệp thường dẫn đến cảm giác mơ hồ và tỷ lệ phản hồi thấp.')}</p>
                            <p>{t('public_pages.about.story.p3', undefined, 'được xây dựng nhằm giải quyết bài toán này bằng công nghệ thực tế: trích xuất nội dung văn bản chính xác, chuẩn hóa thuật ngữ kỹ năng theo ngành nghề và tính toán độ tương đồng ngữ nghĩa bằng giải thuật toán học Cosine Similarity.')}</p>
                        </div>
                    </div>

                    <dl className="divide-y divide-border border-y border-border">
                        {[
                            { value: sysStats.candidates, plus: true, label: t('public_pages.about.stats.candidates') },
                            { value: sysStats.companies, plus: true, label: t('public_pages.about.stats.companies') },
                        ].map((stat) => (
                            <div key={stat.label} className="flex items-baseline justify-between gap-6 py-5">
                                <dt className="text-base text-text-muted">{stat.label}</dt>
                                <dd className="text-3xl font-bold tracking-tight text-text sm:text-4xl"><Counter value={stat.value} suffix={stat.plus ? (stat.value > 10 ? '+' : '') : '%'} /></dd>
                            </div>
                        ))}
                    </dl>
                </div>

                {/* Mission and direction */}
                <div className="grid items-center gap-8 md:grid-cols-2 lg:gap-16">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                        <Image src="/images/interview.jpg" alt={t('landing.audience.recruiter_alt')} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
                    </div>
                    <div className="space-y-8">
                        {['mission', 'vision'].map((key) => (
                            <section key={key}>
                                <h2 className="text-2xl font-bold tracking-tight text-text">{t(`public_pages.about.${key}.title`)}</h2>
                                <p className="mt-3 text-base leading-relaxed text-text-muted">{t(`public_pages.about.${key}.desc`)}</p>
                            </section>
                        ))}
                    </div>
                </div>

                {/* Values */}
                <section className="border-t border-border pt-14">
                    <h2 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">{t('public_pages.about.values.title')}</h2>
                    <p className="mt-3 max-w-xl text-base leading-relaxed text-text-muted">{t('public_pages.about.values.subtitle')}</p>
                    <dl className="mt-10 grid gap-x-16 gap-y-8 md:grid-cols-2">
                        {coreValues.map((val) => (
                            <div key={val.title}>
                                <dt className="text-lg font-semibold text-text">{val.title}</dt>
                                <dd className="mt-1.5 text-[15px] leading-relaxed text-text-muted">{val.description}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

            </main>

            <PublicFooter />
        </div>
    );
}