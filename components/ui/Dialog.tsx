'use client';

import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from '@/store/useLanguageStore';

export const btnPrimary = 'inline-flex items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-700 disabled:opacity-60';
export const btnSecondary = 'inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold text-text transition-colors hover:border-border-hover disabled:opacity-60';
export const btnDanger = 'inline-flex items-center justify-center gap-2 rounded-lg bg-error-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-error-700 disabled:opacity-60';
export const btnSmall = 'inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text transition-colors hover:border-border-hover disabled:opacity-60';
export const inputClass = 'w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-text outline-none placeholder:text-text-subtle focus:border-primary-500';
export const labelClass = 'mb-1.5 block text-sm font-semibold text-text';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Dialog shell of the screens added on 30/12: design tokens only, closes with Escape. */
export default function Dialog({ title, subtitle, onClose, children, footer, wide = false }: {
    title: string;
    subtitle?: ReactNode;
    /** Left out when the dialog must be answered: no close button, no Escape. */
    onClose?: () => void;
    children: ReactNode;
    footer?: ReactNode;
    wide?: boolean;
}) {
    const { t } = useTranslation();
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose?.(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    // The keyboard starts inside the dialog, stays there, and goes back to the button that opened it.
    const panel = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const before = document.activeElement as HTMLElement | null;
        if (!panel.current?.contains(before)) panel.current?.focus({ preventScroll: true });
        return () => { if (before?.isConnected) before.focus({ preventScroll: true }); };
    }, []);
    const onTab = (event: ReactKeyboardEvent) => {
        if (event.key !== 'Tab' || event.defaultPrevented || !panel.current?.contains(event.target as Node)) return; // a picker of the dialog lives outside it
        const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(el => el.offsetParent !== null);
        const edge = event.shiftKey ? items[0] : items[items.length - 1];
        if (!edge || document.activeElement === edge || (event.shiftKey && document.activeElement === panel.current)) {
            event.preventDefault();
            (event.shiftKey ? items[items.length - 1] : items[0])?.focus();
        }
    };

    return (
        <div className="fixed inset-0 z-260 m-0! flex items-center justify-center bg-text/50 p-4 dark:bg-background/80" role="dialog" aria-modal="true" aria-label={title}>
            <div ref={panel} tabIndex={-1} onKeyDown={onTab} className={`flex max-h-[90vh] w-full flex-col overflow-hidden outline-none rounded-lg border border-border bg-surface text-text ${wide ? 'max-w-4xl' : 'max-w-lg'}`}>
                <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 py-4">
                    <div className="min-w-0">
                        <h3 className="text-base font-semibold">{title}</h3>
                        {subtitle && <div className="mt-0.5 text-sm text-text-muted">{subtitle}</div>}
                    </div>
                    {onClose && <button type="button" onClick={onClose} aria-label={t('contact.common.close')} className="shrink-0 rounded-lg p-1.5 text-text-muted hover:bg-surface-hover hover:text-text">
                        <X className="h-4 w-4" />
                    </button>}
                </div>
                <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
                {footer && <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-border px-5 py-3">{footer}</div>}
            </div>
        </div>
    );
}
