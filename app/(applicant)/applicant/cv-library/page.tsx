'use client';
import OnQueryParam from '@/components/shared/OnQueryParam';
import { EmptyState } from '@/components/ui/EmptyState';

import { useState, useEffect } from 'react';
import { UploadCloud, Trash2, Eye, Clock, GraduationCap, Briefcase, ChevronRight, Zap, Search, ChevronLeft, Activity, AlertTriangle, Mail, Phone, GitCommitHorizontal, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import CvWarning from '@/components/applications/CvWarning';
import DocumentViewer from '@/components/shared/DocumentViewer';
import CandidateSkillsModal from '@/components/candidates/CandidateSkillsModal';
import { useMyCvLibrary } from '@/features/application/useApplication';
import { useSubscription } from '@/hooks/useSubscription';
import { useSubscriptionPlans } from '@/hooks/useSubscriptionPlans';
import { useTranslation } from '@/store/useLanguageStore';
import { CardListSkeleton, PageSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';

export default function CVLibraryPage() {
    const { t, language } = useTranslation();
    const locale = language === 'EN' ? 'en-US' : 'vi-VN';
    const { cvs, isLoading, hasError, retry, isUploading, uploadProgress, uploadFiles, deleteCV, addCVUrl, setPrimary, setWarningReply } = useMyCvLibrary();

    // Lấy thông tin sức chứa CV theo gói
    const { data: myPlanRes } = useSubscription();
    const { data: plansRes } = useSubscriptionPlans('applicant');
    const currentPlanCode = myPlanRes?.data?.current_plan_code || 'app_free';
    const currentPlan = plansRes?.data?.find((p: any) => p.plan_code === currentPlanCode);
    const maxCvUploads = currentPlan?.features?.max_cv_uploads || 2;
    const isQuotaExceeded = cvs.length >= maxCvUploads;

    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 9;

    const [previewDocument, setPreviewDocument] = useState<{
        url: string;
        filename: string;
    } | null>(null);

    const [selectedCandidateForSkills, setSelectedCandidateForSkills] = useState<any | null>(null);

    const [urlInput, setUrlInput] = useState('');
    const [urlName, setUrlName] = useState('');

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (isQuotaExceeded) {
            toast.error(t('applicant.cv_library.quota_toast', { max: maxCvUploads }));
            e.target.value = '';
            return;
        }
        await uploadFiles(e.target.files);
        e.target.value = '';
    };

    const handleAddUrl = async () => {
        if (isQuotaExceeded) {
            toast.error(t('applicant.cv_library.quota_toast', { max: maxCvUploads }));
            return;
        }
        if (!urlInput) return;
        
        // Add URL
        await addCVUrl(urlInput, urlName || t('applicant.cv_library.default_url_name'));
        setUrlInput('');
        setUrlName('');
    };

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    if (isLoading) return <PageSkeleton filters><CardListSkeleton grid items={6} /></PageSkeleton>;
    if (hasError) return <LoadError onRetry={retry} />;

    const filtered = cvs.filter(cv =>
        cv.display_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cv.filename?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const paginatedCVs = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const totalPages = Math.ceil(filtered.length / pageSize);

    return (
        <div className="space-y-6 animate-in fade-in pb-8">
            <OnQueryParam name="q" onValue={setSearchTerm} />
            {/* Tiêu đề & Thống kê */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                <div className="flex-1">
                    <h1 className="text-2xl font-semibold tracking-tight text-text">{t('applicant.cv_library.title')}</h1>
                    <p className="mt-1 text-sm text-text-muted">{t('applicant.cv_library.subtitle')}</p>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
                    <div className="bg-info-50 dark:bg-info-500/10 border border-info-100 dark:border-info-500/20 p-2.5 pr-4 rounded-2xl flex items-center gap-3 transition-colors">
                        <div className="w-10 h-10 bg-info-100 dark:bg-info-500/20 text-info-600 dark:text-info-400 flex items-center justify-center rounded-xl shrink-0">
                            <Activity className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-[11px] font-semibold text-info-600 dark:text-info-400 mb-0.5">{t('applicant.cv_library.capacity')}</p>
                            <p className="text-sm font-bold text-info-700 dark:text-info-100">
                                <span className={isQuotaExceeded ? "text-error-600 dark:text-error-500" : ""}>{cvs.length}</span> / {maxCvUploads} CV
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* BỘ LỌC TÌM KIẾM */}
            {cvs.length > 0 && (
                <div className="flex flex-col lg:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder={t('applicant.cv_library.search')}
                            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-slate-700 dark:text-white text-sm font-medium focus:border-primary-500 transition-colors shadow-sm"
                            data-page-search
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            )}

            {/* KHU VỰC UPLOAD CHUNG */}
            <div className={`relative ${isQuotaExceeded ? 'bg-error-50/50 dark:bg-error-900/10 border-error-200 dark:border-error-800/50' : 'bg-primary-50/50 dark:bg-primary-900/10 border-primary-200 dark:border-primary-800 hover:bg-primary-50 dark:hover:bg-primary-900/20'} border-2 border-dashed rounded-3xl p-10 text-center transition-all group overflow-hidden`}>
                <input aria-label={t('common.a11y.upload_files')} type="file" multiple accept=".pdf,.docx" onChange={handleUpload} disabled={isUploading || isQuotaExceeded} className={`absolute inset-0 w-full h-full opacity-0 z-5 ${isQuotaExceeded ? 'cursor-not-allowed' : 'cursor-pointer disabled:cursor-not-allowed'}`} />
                {isUploading ? (
                    <div className="flex flex-col items-center justify-center space-y-4 relative z-10">
                        <div className="relative w-14 h-14">
                            <div className="absolute inset-0 border-4 border-primary-200/50 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-primary-600 rounded-full border-t-transparent animate-spin"></div>
                        </div>
                        <div>
                            <h3 className="font-semibold text-slate-800 dark:text-white text-lg">{t('applicant.cv_library.uploading')}</h3>
                            <p className="text-sm text-primary-600 dark:text-primary-400 font-medium mt-1">{t('applicant.cv_library.progress', { current: uploadProgress.current, total: uploadProgress.total })}</p>
                        </div>
                    </div>
                ) : isQuotaExceeded ? (
                    <div className="flex flex-col items-center justify-center space-y-3 pointer-events-none relative z-0">
                        <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-sm">
                            <AlertTriangle className="w-8 h-8 text-error-500 dark:text-error-400" />
                        </div>
                        <h3 className="font-semibold text-slate-800 dark:text-white text-lg mt-2">{t('applicant.cv_library.quota_title', { max: maxCvUploads })}</h3>
                        <p className="text-error-500 dark:text-error-400 text-sm font-medium">{t('applicant.cv_library.quota_desc')}</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center space-y-3 pointer-events-none relative z-0">
                        <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-sm transition-transform duration-300">
                            <UploadCloud className="w-8 h-8 text-primary-500 dark:text-primary-400" />
                        </div>
                        <h3 className="font-semibold text-slate-800 dark:text-white text-lg mt-2">{t('applicant.cv_library.drop_title')}</h3>
                        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('applicant.cv_library.drop_desc')}</p>
                    </div>
                )}
            </div>

            {/* NHẬP URL */}
            {!isQuotaExceeded && (
                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row gap-4 items-center">
                    <div className="flex-1 w-full">
                        <input type="text" value={urlInput} onChange={e => setUrlInput(e.target.value)} placeholder={t('applicant.cv_library.url_placeholder')} className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-sm font-medium focus:border-primary-500 transition-colors shadow-sm" disabled={isUploading} />
                    </div>
                    <div className="w-full md:w-1/3">
                        <input type="text" value={urlName} onChange={e => setUrlName(e.target.value)} placeholder={t('applicant.cv_library.name_placeholder')} className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-sm font-medium focus:border-primary-500 transition-colors shadow-sm" disabled={isUploading} />
                    </div>
                    <button onClick={handleAddUrl} disabled={!urlInput.trim() || isUploading} className="w-full md:w-auto px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl disabled:opacity-50 transition-colors shrink-0 shadow-sm">
                        {t('applicant.cv_library.add_url')}
                    </button>
                </div>
            )}

            {/* DANH SÁCH CV CARD */}
            {cvs.length > 0 && (
                <>
                    <div className="text-sm font-medium text-slate-500 dark:text-slate-400 px-2">
                        {t('applicant.common.found_before')}<span className="text-primary-600 dark:text-primary-400 font-semibold">{filtered.length}</span>{t('applicant.common.found_after')}
                    </div>
                    {paginatedCVs.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {paginatedCVs.map(cv => {
                                const cInfo = cv.candidate_info || {};
                                const skills = cv.extracted_skills || [];
                                const displayName = cv.display_name || cv.filename || t('applicant.cv_library.unnamed');

                                return (
                                    <div key={cv.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col hover:shadow-md hover:border-primary-300 dark:hover:border-primary-700 transition-all group h-full">

                                        {/* Tiêu đề & Icon */}
                                        <div className="flex items-start gap-4 mb-5">
                                            <div className="w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center font-bold text-xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-800">
                                                {displayName.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0 pt-1">
                                                <h4 className="font-semibold text-slate-900 dark:text-white text-base truncate group-hover:text-primary-600 transition-colors" title={displayName}>
                                                    {displayName}
                                                </h4>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate mt-0.5" title={cv.filename}>{cv.filename}</p>
                                                {cv.is_primary ? (
                                                    <span className="mt-1.5 inline-block rounded border border-primary-600 px-1.5 py-0.5 text-xs font-semibold text-primary-600 dark:text-primary-400">{t('contact.cv.primary')}</span>
                                                ) : (
                                                    <button type="button" onClick={() => setPrimary(cv.id)} className="mt-1.5 text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline">{t('contact.cv.set_primary')}</button>
                                                )}
                                                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-2">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    {cv.created_at ? new Date(cv.created_at).toLocaleDateString(locale) : t('applicant.common.unknown')}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Thông tin phân tích AI */}
                                        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 border border-slate-100 dark:border-slate-800">
                                            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
                                                <Zap className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" /> {t('applicant.cv_library.ai_analysis')}
                                            </p>

                                            <div className="flex items-center gap-2 mb-4">
                                                {cInfo.email && (
                                                    <a href={`mailto:${cInfo.email}`} title={cInfo.email} className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition-colors">
                                                        <Mail className="w-3.5 h-3.5" />
                                                    </a>
                                                )}
                                                {cInfo.phone && (
                                                    <a href={`tel:${cInfo.phone}`} title={cInfo.phone} className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition-colors">
                                                        <Phone className="w-3.5 h-3.5" />
                                                    </a>
                                                )}
                                                {cInfo.github && (
                                                    <a href={`https://${cInfo.github.replace('https://', '')}`} target="_blank" rel="noreferrer" title="GitHub" className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                                                        <GitCommitHorizontal className="w-3.5 h-3.5" />
                                                    </a>
                                                )}
                                                {cInfo.linkedin && (
                                                    <a href={`https://${cInfo.linkedin.replace('https://', '')}`} target="_blank" rel="noreferrer" title="LinkedIn" className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-blue-600 transition-colors">
                                                        <Globe className="w-3.5 h-3.5" />
                                                    </a>
                                                )}
                                            </div>

                                            <div className="space-y-2.5 mb-4">
                                                <div className="flex items-center gap-2.5 text-sm">
                                                    <GraduationCap className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                                                    <span className="font-semibold text-slate-700 dark:text-slate-200 truncate" title={cInfo.education_level}>
                                                        {cInfo.education_level || t('applicant.cv_library.not_mentioned')}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2.5 text-sm">
                                                    <Briefcase className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                                                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                                                        {t('applicant.cv_library.years', { years: cInfo.years_of_experience || 0 })}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Skills */}
                                            <div className="flex flex-wrap gap-2">
                                                {skills.slice(0, 4).map((skill: any, idx: number) => {
                                                    const skillName = typeof skill === 'string' ? skill : skill.name;
                                                    return (
                                                        <span key={idx} className="px-2 py-1 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 shadow-sm truncate max-w-30">
                                                            {skillName}
                                                        </span>
                                                    );
                                                })}
                                                {skills.length > 4 && (
                                                    <button
                                                        onClick={() => setSelectedCandidateForSkills(cv)}
                                                        className="px-2 py-1 bg-primary-50 dark:bg-primary-900/30 hover:bg-primary-100 text-primary-600 dark:text-primary-400 rounded-lg text-xs font-semibold border border-primary-200 dark:border-primary-800 transition-colors flex items-center gap-1"
                                                    >
                                                        {t('applicant.cv_library.more_skills', { count: skills.length - 4 })} <ChevronRight className="w-3 h-3" />
                                                    </button>
                                                )}
                                                {skills.length === 0 && (
                                                    <span className="text-xs text-slate-500 dark:text-slate-400 italic">{t('applicant.cv_library.no_skills')}</span>
                                                )}
                                            </div>
                                        </div>

                                        <CvWarning cv={cv} onReplied={text => setWarningReply(cv.id, text)} />

                                        {/* Footer Hành động */}
                                        <div className="mt-auto pt-5 flex justify-between items-center px-1">
                                            <button
                                                onClick={() => setPreviewDocument({ url: cv.file_url || '', filename: displayName })}
                                                className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                                            >
                                                <Eye className="w-4 h-4" /> {t('applicant.common.view_details')}
                                            </button>
                                            <button
                                                onClick={() => deleteCV(cv.id, displayName)}
                                                className="p-2 text-slate-500 dark:text-slate-400 hover:text-error-600 hover:bg-error-50 dark:hover:bg-error-900/20 rounded-xl transition-colors"
                                                title={t('applicant.cv_library.delete')}
                                            >
                                                <Trash2 className="w-4.5 h-4.5" />
                                            </button>
                                        </div>

                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-16 text-slate-500 dark:text-slate-400 text-sm font-medium">{t('applicant.cv_library.no_match', { term: searchTerm })}</div>
                    )}

                    {/* UI PHÂN TRANG */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between pt-8 border-t border-slate-200 dark:border-slate-800 mt-8">
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                {t('applicant.common.showing')} <span className="font-semibold text-slate-800 dark:text-white">{(currentPage - 1) * pageSize + 1}</span> {t('applicant.common.to')} <span className="font-semibold text-slate-800 dark:text-white">{Math.min(currentPage * pageSize, filtered.length)}</span> {t('applicant.common.results')}
                            </p>
                            <div className="flex items-center gap-2">
                                <button aria-label={t('common.a11y.prev')} onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-sm">
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                                <div className="flex items-center gap-1">
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                        <button key={page} onClick={() => setCurrentPage(page)} className={`w-9 h-9 rounded-lg text-sm font-semibold transition-colors shadow-sm ${currentPage === page ? 'bg-primary-600 text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700'}`}>
                                            {page}
                                        </button>
                                    ))}
                                </div>
                                <button aria-label={t('common.a11y.next')} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-sm">
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}

            {cvs.length === 0 && !isUploading && !isLoading && (
                <EmptyState art="cv" title={t('applicant.cv_library.empty_title')} description={t('applicant.cv_library.empty_desc')} />
            )}

            {/* Modal Chi tiết kỹ năng */}
            {selectedCandidateForSkills && (
                <CandidateSkillsModal
                    isOpen={!!selectedCandidateForSkills}
                    onClose={() => setSelectedCandidateForSkills(null)}
                    candidate={selectedCandidateForSkills}
                />
            )}

            {/* Document Viewer */}
            {previewDocument && (
                <DocumentViewer
                    url={previewDocument.url}
                    filename={previewDocument.filename}
                    onClose={() => setPreviewDocument(null)}
                />
            )}
        </div>
    );
}