'use client';

import { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Globe, Link, Save, Briefcase, Loader2, DollarSign, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/useAuthStore';
import { useMyProfile } from '@/features/application/useApplication';
import { UserRole } from '@/types';
import apiClient from '@/lib/api-client';
import AddressFields from '@/components/pickers/AddressFields';
import AvatarUpload from '@/components/shared/AvatarUpload';
import HiddenCompaniesField, { CompanyRef } from '@/components/shared/HiddenCompaniesField';
import { useTranslation } from '@/store/useLanguageStore';

export default function ProfileForm() {
    const { t } = useTranslation();
    const { user, updateUser } = useAuthStore();
    const { profile, setProfile, isLoading, isSaving, updateProfile } = useMyProfile();

    if (isLoading || !user) {
        return (
            <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-200 border-t-primary-600" />
            </div>
        );
    }

    const isApplicant = user.role === UserRole.APPLICANT;
    const isHR = user.role === UserRole.HR_OWNER || user.role === UserRole.HR_MEMBER;

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (updateUser) {
            await updateProfile({
                ...profile,
                // Chosen on "Account and data"; the copy in this form may be out of date.
                job_alerts: undefined,
                email_prefs: undefined,
                hidden_from_company_ids: profile.hidden_from_companies?.map((c: CompanyRef) => c.id),
                avatar: profile.avatar_url || profile.avatar || user?.avatar_url,
                avatar_url: profile.avatar_url || profile.avatar || user?.avatar_url
            }, updateUser);
        }
    };

    return (
        <div className="w-full space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 shadow-sm">

                {/* Khu vực Avatar */}
                <div className="flex flex-col sm:flex-row items-center gap-6 mb-10 pb-8 border-b border-slate-100 dark:border-slate-800">
                    <AvatarUpload
                        value={profile.avatar_url || profile.avatar || user?.avatar_url}
                        fallbackName={profile?.full_name || user?.full_name || 'User'}
                        onChange={(url) => {
                            setProfile((prev: any) => ({ ...prev, avatar_url: url, avatar: url }));
                            if (updateUser) {
                                updateUser({ ...user, avatar_url: url });
                            }
                        }}
                        size="lg"
                    />
                    <div className="text-center sm:text-left">
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-1">{t('applicant.profile_form.avatar')}</h2>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('applicant.profile_form.avatar_hint')}</p>
                    </div>
                </div>

                <form onSubmit={handleProfileUpdate} className="space-y-6">
                    {/* THÔNG TIN CHUNG (Ai cũng có) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('applicant.profile_form.full_name')} <span className="text-error-500 dark:text-error-400">*</span></label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
                                <input
                                    type="text" required
                                    value={profile.full_name || ''}
                                    onChange={(e) => setProfile((prev: any) => ({ ...prev, full_name: e.target.value }))}
                                    className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm font-semibold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
                                <input
                                    type="email" disabled
                                    value={profile.email || ''}
                                    className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold text-slate-500 dark:text-slate-400 cursor-not-allowed"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('applicant.profile_form.phone')}</label>
                            <div className="relative">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
                                <input
                                    type="tel"
                                    value={profile.phone || ''}
                                    onChange={(e) => setProfile((prev: any) => ({ ...prev, phone: e.target.value }))}
                                    className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm font-semibold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                    placeholder="0912..."
                                />
                            </div>
                        </div>

                        {/* BLOCK DÀNH RIÊNG CHO HR */}
                        {isHR && (
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('applicant.profile_form.extension')}</label>
                                <div className="relative">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
                                    <input
                                        type="text"
                                        value={profile.extension_phone || ''}
                                        onChange={(e) => setProfile((prev: any) => ({ ...prev, extension_phone: e.target.value }))}
                                        className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm font-semibold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                        placeholder="Ext: 101"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* BLOCK DÀNH RIÊNG CHO HR (Chức danh nội bộ) */}
                    {isHR && (
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('applicant.profile_form.job_title')}</label>
                            <div className="relative">
                                <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
                                <input
                                    type="text"
                                    value={profile.job_title_internal || ''}
                                    onChange={(e) => setProfile((prev: any) => ({ ...prev, job_title_internal: e.target.value }))}
                                    className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm font-semibold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                    placeholder={t('applicant.profile_form.job_title_placeholder')}
                                />
                            </div>
                        </div>
                    )}

                    {/* BLOCK DÀNH RIÊNG CHO APPLICANT */}
                    {isApplicant && (
                        <>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                    {t('applicant.profile_form.headline')} <span className="px-1.5 py-0.5 rounded text-[11px] bg-primary-100 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">SEO CV</span>
                                </label>
                                <div className="relative">
                                    <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
                                    <input
                                        type="text"
                                        value={profile.headline || ''}
                                        onChange={(e) => setProfile((prev: any) => ({ ...prev, headline: e.target.value }))}
                                        className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm font-semibold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                        placeholder={t('applicant.profile_form.headline_placeholder')}
                                    />
                                </div>
                            </div>

                            <div className="md:col-span-2 border-t border-border pt-6">
                                <AddressFields
                                    idPrefix="profile"
                                    title={<h3 className="text-sm font-semibold text-text">{t('applicant.profile_form.location')}</h3>}
                                    value={profile.current_location} streetPlaceholder={t('applicant.profile_form.street_placeholder')}
                                    onChange={patch => setProfile((prev: any) => ({ ...prev, current_location: { ...prev.current_location, ...patch } }))}
                                />
                            </div>

                            {/* Lương mong muốn */}
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('applicant.profile_form.min_salary')}</label>
                                <div className="relative">
                                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
                                    <input
                                        type="number"
                                        value={profile.expected_salary_min || ''}
                                        onChange={(e) => setProfile((prev: any) => ({ ...prev, expected_salary_min: Number(e.target.value) }))}
                                        className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm font-semibold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                        placeholder="15000000"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('applicant.profile_form.links')}</label>
                                    {(profile.portfolio || []).map((url: string, idx: number) => (
                                        <div key={idx} className="flex items-center gap-2 mb-2">
                                            <div className="relative flex-1">
                                                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
                                                <input
                                                    type="text"
                                                    value={url}
                                                    onChange={(e) => {
                                                        const newPortfolio = [...(profile.portfolio || [])];
                                                        newPortfolio[idx] = e.target.value;
                                                        setProfile((prev: any) => ({ ...prev, portfolio: newPortfolio }));
                                                    }}
                                                    className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm font-semibold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                                    placeholder="github.com/..."
                                                />
                                            </div>
                                            <button 
                                                type="button" 
                                                onClick={() => {
                                                    const newPortfolio = [...(profile.portfolio || [])];
                                                    newPortfolio.splice(idx, 1);
                                                    setProfile((prev: any) => ({ ...prev, portfolio: newPortfolio }));
                                                }} 
                                                className="p-3 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors"
                                                title={t('applicant.profile_form.remove_link')}
                                            >
                                                <X className="w-5 h-5" />
                                            </button>
                                        </div>
                                    ))}
                                    <button 
                                        type="button" 
                                        onClick={() => {
                                            setProfile((prev: any) => ({ ...prev, portfolio: [...(prev.portfolio || []), ''] }));
                                        }} 
                                        className="text-sm font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center gap-1"
                                    >
                                        {t('applicant.profile_form.add_link')}
                                    </button>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">LinkedIn</label>
                                    <div className="relative">
                                        <Link className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
                                        <input
                                            type="text"
                                            value={profile.linkedin || ''}
                                            onChange={(e) => setProfile((prev: any) => ({ ...prev, linkedin: e.target.value }))}
                                            className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm font-semibold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                            placeholder="linkedin.com/in/..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Săn ứng viên (P3 nhóm 3): ứng viên chủ động cho nhà tuyển dụng tìm thấy */}
                    {isApplicant && (
                        <label className="flex items-start justify-between gap-4 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 cursor-pointer">
                            <span>
                                <span className="block text-sm font-semibold text-slate-700 dark:text-slate-200">{t('applicant.profile_form.searchable')}</span>
                                <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1">{t('applicant.profile_form.searchable_hint')}</span>
                            </span>
                            <input
                                type="checkbox"
                                role="switch"
                                checked={!!profile.is_searchable}
                                onChange={(e) => setProfile((prev: any) => ({ ...prev, is_searchable: e.target.checked }))}
                                className="mt-1 w-5 h-5 accent-primary-600 shrink-0 cursor-pointer"
                            />
                        </label>
                    )}

                    {isApplicant && profile.is_searchable && (
                        <HiddenCompaniesField
                            value={profile.hidden_from_companies || []}
                            onChange={(hidden_from_companies) => setProfile((prev: any) => ({ ...prev, hidden_from_companies }))}
                        />
                    )}

                    {/* BIO */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('applicant.profile_form.bio')}</label>
                        <textarea
                            value={profile.bio || ''}
                            onChange={(e) => setProfile((prev: any) => ({ ...prev, bio: e.target.value }))}
                            rows={4}
                            className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm font-medium text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all resize-none"
                            placeholder={isApplicant ? t('applicant.profile_form.bio_placeholder_applicant') : t('applicant.profile_form.bio_placeholder')}
                        />
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="w-full sm:w-auto px-8 py-3.5 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold rounded-2xl transition-all shadow-md disabled:shadow-none flex items-center justify-center gap-2 mt-4"
                        >
                            {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                            {isSaving ? t('applicant.profile_form.saving') : t('applicant.profile_form.save')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}