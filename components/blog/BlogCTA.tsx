'use client';

import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';

export default function BlogCTA() {
    const { t } = useTranslation();
    return (
        <div className="relative overflow-hidden rounded-3xl border border-blue-200/80 dark:border-blue-800/60 p-6 sm:p-7 text-white shadow-xl font-sans bg-primary-600">

            <div className="relative z-10 space-y-4">

                <div>
                    <h4 className="text-lg font-bold tracking-tight leading-snug">
                        {t('public_pages.blog.cta.title', undefined, 'Chấm điểm CV cùng AI Verisem')}
                    </h4>
                    <p className="mt-1.5 text-xs sm:text-sm text-blue-100 font-medium leading-relaxed">
                        {t('public_pages.blog.cta.desc', undefined, 'Kiểm tra độ tương thích hồ sơ với JD và tối ưu hóa từ khóa chuẩn ATS chỉ trong 10 giây.')}
                    </p>
                </div>

                <div className="space-y-2 pt-1">
                    <Link
                        href={ROUTES.PUBLIC_JOBS}
                        className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-white text-blue-700 font-semibold text-xs hover:bg-blue-50 hover:shadow-md transition-all shadow-sm"
                    >
                        <Search className="w-3.5 h-3.5" />
                        <span>{t('public_pages.blog.cta.explore_jobs', undefined, 'Khám phá việc làm ngay')}</span>
                    </Link>

                    <Link
                        href={ROUTES.REGISTER}
                        className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs transition-colors"
                    >
                        <span>{t('public_pages.blog.cta.register_free', undefined, 'Đăng ký tài khoản miễn phí')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
