import { useState, useEffect, useCallback } from 'react';
import { applicationService } from './application.service';
import { Job, CV, Application, Notification, NotificationReadStatus } from '@/types';
import toast from 'react-hot-toast';
import { useLanguageStore } from '@/store/useLanguageStore';
import { contactService } from '@/features/contact/contact.service';
import { apiError } from '@/utils/download';

/**
 * Hook quản lý Trang Khám phá Việc làm (Apply Page)
 */
// Toasts and confirms run at event time: read the current language from the store, not from a hook.
const tr = (key: string, params?: Record<string, string | number>) => useLanguageStore.getState().t(`applicant.toasts.${key}`, params);

export function useExploreJobs() {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [cvLibrary, setCvLibrary] = useState<CV[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filterOptions, setFilterOptions] = useState({
        locations: [] as string[], workModes: [] as string[], jobLevels: [] as string[],
        employmentTypes: [] as string[], skills: [] as string[], companies: [] as string[],
        industries: [] as string[], educations: [] as string[]
    });

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [jobData, cvData] = await Promise.all([
                applicationService.getAvailableJobs(),
                applicationService.getMyCvLibrary()
            ]);
            setJobs(jobData);
            setCvLibrary(cvData);

            // Bóc tách filter options từ jobData
            const data = jobData;
            setFilterOptions({
                locations: [...new Set(data.map((j: any) => j.location?.city).filter(Boolean))] as string[],
                workModes: [...new Set(data.map((j: any) => j.work_mode).filter(Boolean))] as string[],
                jobLevels: [...new Set(data.map((j: any) => j.job_level).filter(Boolean))] as string[],
                employmentTypes: [...new Set(data.map((j: any) => j.employment_type).filter(Boolean))] as string[],
                skills: [...new Set(data.flatMap((j: any) => j.required_skills?.map((s: any) => typeof s === 'string' ? s : s.name) || []))] as string[],
                companies: [...new Set(data.map((j: any) => j.company_name).filter(Boolean))] as string[],
                industries: [...new Set(data.map((j: any) => j.industry).filter(Boolean))] as string[],
                educations: [...new Set(data.map((j: any) => j.education?.min_level).filter(Boolean))] as string[]
            });
        } catch (error) {
            toast.error(tr('load_error'));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return { jobs, cvLibrary, isLoading, filterOptions };
}

/**
 * Hook quản lý Lịch sử ứng tuyển và Thông báo (My Applications Page)
 */
export function useMyApplications() {
    const [apps, setApps] = useState<Application[]>([]);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [appsData, notifData] = await Promise.all([
                applicationService.getMyApplications(),
                applicationService.getMyNotifications()
            ]);
            setApps(appsData);
            setNotifications(notifData);
        } catch (error) {
            toast.error(tr('load_error'));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const markAsRead = async (id: string) => {
        try {
            await applicationService.markNotificationAsRead(id);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, status: NotificationReadStatus.READ } : n));
        } catch {
            toast.error(tr('notification_update_error'));
        }
    };

    const removeNotification = async (id: string) => {
        try {
            await applicationService.deleteNotification(id);
            setNotifications(prev => prev.filter(n => n.id !== id));
            toast.success(tr('notification_deleted'));
        } catch {
            toast.error(tr('notification_delete_error'));
        }
    };

    return { apps, notifications, isLoading, markAsRead, removeNotification };
}

/**
 * Hook quản lý Thư viện CV cá nhân
 */
export function useMyCvLibrary() {
    const [cvs, setCvs] = useState<CV[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });

    const fetchLibrary = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await applicationService.getMyCvLibrary();
            setCvs(data);
        } catch (error) {
            toast.error(tr('cv_library_error'));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchLibrary();
    }, [fetchLibrary]);

    const uploadFiles = async (files: FileList | null) => {
        if (!files || files.length === 0) return;

        const MAX_FILE_SIZE = 5 * 1024 * 1024;
        const validFiles = Array.from(files).filter(file => file.size <= MAX_FILE_SIZE);

        if (validFiles.length < files.length) {
            toast.error(tr('skipped_large', { count: files.length - validFiles.length }));
        }

        if (validFiles.length === 0) return;

        setIsUploading(true);
        setUploadProgress({ current: 0, total: validFiles.length });
        let successCount = 0;

        for (let i = 0; i < validFiles.length; i++) {
            const file = validFiles[i];
            const formData = new FormData();
            formData.append('file', file);
            formData.append('display_name', file.name.split('.')[0]);

            setUploadProgress(prev => ({ ...prev, current: i + 1 }));

            try {
                await applicationService.uploadMyCV(formData);
                successCount++;
            } catch (error: any) {
                toast.error(tr('upload_error', { name: file.name, detail: error.response?.data?.detail || tr('unknown_error') }));
            }
        }

        setIsUploading(false);
        if (successCount > 0) {
            toast.success(tr('cv_uploaded', { count: successCount }));
            await fetchLibrary();
        }
    };

    const deleteCV = async (cvId: string, name: string) => {
        if (!confirm(tr('cv_delete_confirm', { name }))) return;

        try {
            await applicationService.deleteMyCV(cvId);
            toast.success(tr('cv_deleted'));
            setCvs(prev => prev.filter(cv => cv.id !== cvId));
        } catch (error: any) {
            toast.error(error.response?.data?.detail || tr('cv_delete_error'));
        }
    };

    const addCVUrl = async (url: string, display_name: string) => {
        setIsUploading(true);
        try {
            await applicationService.addMyCVViaUrl({ url, display_name });
            toast.success(tr('cv_url_added'));
            await fetchLibrary();
        } catch (error: any) {
            toast.error(error.response?.data?.detail || tr('cv_add_error'));
        } finally {
            setIsUploading(false);
        }
    };

    const setPrimary = async (cvId: string) => {
        try {
            await contactService.setPrimaryCv(cvId);
            setCvs(prev => prev.map(cv => ({ ...cv, is_primary: cv.id === cvId })));
            toast.success(useLanguageStore.getState().t('contact.cv.primary_done'));
        } catch (error) {
            toast.error(apiError(error, useLanguageStore.getState().t('contact.cv.primary_error')));
        }
    };

    const setWarningReply = (cvId: string, text: string) =>
        setCvs(prev => prev.map(cv => cv.id === cvId ? { ...cv, warning_reply: { text, at: new Date().toISOString() } } : cv));

    return { cvs, isLoading, isUploading, uploadProgress, uploadFiles, deleteCV, addCVUrl, setPrimary, setWarningReply };
}

/**
 * Hook quản lý Thư viện Thư giới thiệu (Cover Letter)
 */
export function useCoverLetterLibrary() {
    const [coverLetters, setCoverLetters] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });

    const fetchLibrary = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await applicationService.getMyCoverLetters();
            setCoverLetters(data);
        } catch (error) {
            toast.error(tr('cl_library_error'));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchLibrary();
    }, [fetchLibrary]);

    const uploadFiles = async (files: FileList | null) => {
        if (!files || files.length === 0) return;

        const MAX_FILE_SIZE = 5 * 1024 * 1024;
        const validFiles = Array.from(files).filter(file => file.size <= MAX_FILE_SIZE);

        if (validFiles.length < files.length) {
            toast.error(tr('skipped_large', { count: files.length - validFiles.length }));
        }

        if (validFiles.length === 0) return;

        setIsUploading(true);
        setUploadProgress({ current: 0, total: validFiles.length });
        let successCount = 0;

        for (let i = 0; i < validFiles.length; i++) {
            const file = validFiles[i];
            const formData = new FormData();
            formData.append('file', file);
            formData.append('display_name', file.name.split('.')[0]);

            setUploadProgress(prev => ({ ...prev, current: i + 1 }));

            try {
                await applicationService.uploadCoverLetter(formData);
                successCount++;
            } catch (error: any) {
                toast.error(tr('upload_error', { name: file.name, detail: error.response?.data?.detail || tr('unknown_error') }));
            }
        }

        setIsUploading(false);
        if (successCount > 0) {
            toast.success(tr('cl_uploaded', { count: successCount }));
            await fetchLibrary();
        }
    };

    const addCoverLetterUrl = async (url: string, display_name: string) => {
        setIsUploading(true);
        try {
            await applicationService.addCoverLetterViaUrl({ url, display_name });
            toast.success(tr('cl_url_added'));
            await fetchLibrary();
        } catch (error: any) {
            toast.error(error.response?.data?.detail || tr('cl_add_error'));
        } finally {
            setIsUploading(false);
        }
    };

    const deleteCoverLetter = async (clId: string, name: string) => {
        if (!confirm(tr('cl_delete_confirm', { name }))) return;

        try {
            await applicationService.deleteCoverLetter(clId);
            toast.success(tr('cl_deleted'));
            setCoverLetters(prev => prev.filter(cl => cl.id !== clId));
        } catch (error: any) {
            toast.error(error.response?.data?.detail || tr('cl_delete_error'));
        }
    };

    return { coverLetters, isLoading, isUploading, uploadProgress, uploadFiles, deleteCoverLetter, addCoverLetterUrl };
}

/**
 * Hook quản lý Profile cá nhân
 */
export function useMyProfile() {
    const [profile, setProfile] = useState<any>({
        full_name: '', email: '', phone: '', address: '', github: '', linkedin: '', bio: ''
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const fetchProfile = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await applicationService.getMyProfile();
            setProfile(data);
        } catch (error) {
            toast.error(tr('profile_load_error'));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const updateProfile = async (newProfile: any, updateAuthContext: Function) => {
        setIsSaving(true);
        try {
            await applicationService.updateMyProfile(newProfile);
            toast.success(tr('profile_saved'));
            updateAuthContext({ full_name: newProfile.full_name, avatar_url: newProfile.avatar_url || newProfile.avatar }); // Sync với Navbar
        } catch (error: any) {
            toast.error(error.response?.data?.detail || tr('profile_save_error'));
        } finally {
            setIsSaving(false);
        }
    };

    return { profile, setProfile, isLoading, isSaving, updateProfile };
}