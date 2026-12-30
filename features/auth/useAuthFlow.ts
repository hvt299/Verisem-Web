import { useState } from 'react';
import { authService } from './auth.service';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { ROUTES } from '@/constants/routes';
import { tr } from '@/lib/i18n-label';
import { useLanguageStore } from '@/store/useLanguageStore';

const currentLanguage = () => (useLanguageStore.getState().language === 'EN' ? 'en' : 'vi');

export function useAuthFlow() {
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const { login: completeLogin } = useAuthStore();

    const login = async (payload: any) => {
        setIsLoading(true);
        try {
            await authService.login(payload);  // the API sets the httpOnly session cookie
            await completeLogin(router);
            toast.success(tr('auth.toasts.login_success'));
            return true;
        } catch (err: any) {
            const detail = err.response?.data?.detail;
            const errorMsg = typeof detail === 'string' ? detail : (Array.isArray(detail) ? detail[0].msg.replace('Value error, ', '') : tr('auth.toasts.login_error'));
            toast.error(errorMsg);
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (payload: any, hasInviteToken: boolean) => {
        setIsLoading(true);
        try {
            await authService.register({ ...payload, language: currentLanguage() });
            if (hasInviteToken) {
                toast.success(tr('auth.toasts.join_company_success'), { duration: 3000 });
            } else {
                toast.success(tr('auth.toasts.register_success'), { duration: 5000 });
            }
            router.push(ROUTES.LOGIN);
            return true;
        } catch (err: any) {
            const detail = err.response?.data?.detail;
            toast.error(typeof detail === 'string' ? detail : tr('auth.toasts.server_error'));
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const socialLoginFlow = async (
        provider: 'google' | 'linkedin',
        payload: any,
        actionType: 'login' | 'register' = 'login'
    ) => {
        setIsLoading(true);
        try {
            const res = await authService.socialLogin(provider, { ...payload, language: currentLanguage() });

            if (res.status === 202 && res.data.action === 'require_role') {
                return { requireRole: true };
            }

            await completeLogin(router);
            toast.success(actionType === 'login' ? tr('auth.toasts.login_success') : tr('auth.toasts.social_register_success'));
            return { success: true };
        } catch (err: any) {
            toast.error(
                err.response?.data?.detail ||
                tr('auth.toasts.social_error', { provider })
            );

            return {
                success: false,
            };
        } finally {
            setIsLoading(false);
        }
    };

    const forgotPassword = async (email: string) => {
        setIsLoading(true);
        try {
            await authService.forgotPassword(email);
            toast.success(tr('auth.toasts.reset_link_sent'));
            return true;
        } catch (error) {
            toast.error(tr('auth.toasts.generic_error'));
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    return { isLoading, login, register, forgotPassword, socialLoginFlow };
}