'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnDanger, btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import { authService } from '@/features/auth/auth.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { UserRole } from '@/types';
import { apiError } from '@/utils/download';

/** Same rule as validate_strong_password in the API. */
const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#+\-_=])[A-Za-z\d@$!%*?&#+\-_=]{8,}$/;
const EMPTY = { current: '', next: '', repeat: '' };

/** Change password and delete the account: the API had both, the pages had neither. */
export default function AccountSecurity() {
    const { t } = useTranslation();
    const router = useRouter();
    const { user, logout } = useAuthStore();
    const [form, setForm] = useState(EMPTY);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [typed, setTyped] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);
    if (!user) return null;

    const word = t('contact.account.delete_word');
    const consequence = t(user.role === UserRole.APPLICANT ? 'contact.account.delete_applicant'
        : user.role === UserRole.HR_OWNER ? 'contact.account.delete_owner' : 'contact.account.delete_member');

    const changePassword = async (e: FormEvent) => {
        e.preventDefault();
        if (!STRONG_PASSWORD.test(form.next)) return toast.error(t('contact.account.new_hint'));
        if (form.next !== form.repeat) return toast.error(t('contact.account.mismatch'));
        setIsSaving(true);
        try {
            await authService.changePassword(form.current, form.next);
            toast.success(t('contact.account.changed'));
            setForm(EMPTY);
        } catch (err) {
            toast.error(apiError(err, t('contact.account.change_error')));
        } finally {
            setIsSaving(false);
        }
    };

    const deleteAccount = async () => {
        setIsDeleting(true);
        try {
            await authService.deleteAccount();
            toast.success(t('contact.account.deleted'));
            logout(router);
        } catch (err) {
            toast.error(apiError(err, t('contact.account.delete_error')));
            setIsDeleting(false);
        }
    };

    const field = (name: keyof typeof EMPTY, label: string, autoComplete: string) => (
        <div>
            <label htmlFor={`password-${name}`} className={labelClass}>{label}</label>
            <input id={`password-${name}`} type="password" required autoComplete={autoComplete} value={form[name]}
                onChange={e => setForm({ ...form, [name]: e.target.value })} className={inputClass} />
        </div>
    );

    return (
        <div className="space-y-6">
            <section className="rounded-lg border border-border bg-surface p-6">
                <h2 className="text-lg font-semibold text-text">{t('contact.account.password_title')}</h2>
                <p className="mt-1 text-sm text-text-muted">{t('contact.account.password_hint')}</p>
                <form onSubmit={changePassword} className="mt-4 max-w-md space-y-4">
                    <input type="text" name="username" autoComplete="username" value={user.email} readOnly hidden />
                    {field('current', t('contact.account.current'), 'current-password')}
                    {field('next', t('contact.account.new'), 'new-password')}
                    <p className="text-xs text-text-muted">{t('contact.account.new_hint')}</p>
                    {field('repeat', t('contact.account.repeat'), 'new-password')}
                    <button type="submit" disabled={isSaving} className={btnPrimary}>
                        {isSaving && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.account.change')}
                    </button>
                </form>
            </section>
            <section className="rounded-lg border border-border bg-surface p-6">
                <h2 className="text-lg font-semibold text-text">{t('contact.account.delete_title')}</h2>
                <p className="mt-1 max-w-prose text-sm text-text-muted">{consequence}</p>
                <button type="button" onClick={() => { setTyped(''); setIsDeleteOpen(true); }} className={`${btnSecondary} mt-4 text-error-600`}>{t('contact.account.delete')}</button>
            </section>
            {isDeleteOpen && (
                <Dialog title={t('contact.account.delete_title')} subtitle={user.email} onClose={() => { if (!isDeleting) setIsDeleteOpen(false); }} footer={
                    <>
                        <button type="button" onClick={() => setIsDeleteOpen(false)} disabled={isDeleting} className={btnSecondary}>{t('contact.common.cancel')}</button>
                        <button type="button" onClick={deleteAccount} disabled={isDeleting || typed.trim().toUpperCase() !== word} className={btnDanger}>
                            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.account.delete')}
                        </button>
                    </>
                }>
                    <p className="text-sm">{consequence}</p>
                    <label htmlFor="delete-word" className={`${labelClass} mt-4`}>{t('contact.account.delete_type', { word })}</label>
                    <input id="delete-word" value={typed} onChange={e => setTyped(e.target.value)} autoComplete="off" className={inputClass} />
                </Dialog>
            )}
        </div>
    );
}
