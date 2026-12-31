'use client';

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { useIsPhone } from '@/hooks/useIsPhone';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';

/** Spread on the button that opens the popover. */
export interface TriggerProps {
    ref: (node: HTMLElement | null) => void;
    onClick: () => void;
    'aria-expanded': boolean;
    'aria-haspopup': 'dialog' | 'menu' | 'listbox';
    'aria-controls': string | undefined;
}

export interface PopoverProps {
    /** Name of the panel for screen readers, and its title on a phone. */
    label: string;
    trigger: (props: TriggerProps, open: boolean) => ReactNode;
    children: ReactNode | ((close: (returnFocus?: boolean) => void) => ReactNode);
    align?: 'start' | 'end';
    kind?: TriggerProps['aria-haspopup'];
    /** Width and padding of the panel on a desktop. */
    className?: string;
    /** The panel is at least as wide as the trigger. */
    matchWidth?: boolean;
    /** Anchor the panel to this element instead of the trigger (a whole search bar, for example). */
    anchor?: HTMLElement | null;
    onOpenChange?: (open: boolean) => void;
}

const GAP = 8;
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Only one popover is open at a time: opening one closes the other. */
let closeCurrent: (() => void) | null = null;

/**
 * The one frame for everything that drops down. It closes on a click outside, on Escape, on a page change
 * and when another one opens; it flips up near the bottom edge and never grows past the window.
 * On a phone it is a sheet that slides up from the bottom.
 */
export default function Popover({ label, trigger, children, align = 'end', kind = 'dialog', className, matchWidth = false, anchor, onOpenChange }: PopoverProps) {
    const { t } = useTranslation();
    const pathname = usePathname();
    const isPhone = useIsPhone();
    const id = useId();
    const [open, setOpenState] = useState(false);
    const [openedOn, setOpenedOn] = useState(pathname);
    const triggerRef = useRef<HTMLElement | null>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const notify = useRef(onOpenChange);
    useEffect(() => { notify.current = onOpenChange; });

    // A page change closes it, whoever caused the change.
    const visible = open && openedOn === pathname;

    const close = useCallback((returnFocus = true) => {
        setOpenState(false);
        if (returnFocus) triggerRef.current?.focus({ preventScroll: true });
    }, []);

    const toggle = () => {
        if (visible) return close();
        setOpenedOn(pathname);
        setOpenState(true);
    };

    useEffect(() => {
        if (!visible) return;
        closeCurrent?.();
        const closeThis = () => setOpenState(false);
        closeCurrent = closeThis;
        notify.current?.(true);

        const onPointer = (event: PointerEvent) => {
            const target = event.target as Node;
            if (!panelRef.current?.contains(target) && !triggerRef.current?.contains(target)) setOpenState(false);
        };
        // Captured before the window listeners of a dialog, so Escape closes the menu and not the dialog under it.
        const onKey = (event: KeyboardEvent) => {
            if (event.key !== 'Escape' || event.isComposing) return;
            event.stopPropagation();
            event.preventDefault();
            close();
        };
        document.addEventListener('pointerdown', onPointer, true);
        window.addEventListener('keydown', onKey, true);
        return () => {
            document.removeEventListener('pointerdown', onPointer, true);
            window.removeEventListener('keydown', onKey, true);
            if (closeCurrent === closeThis) closeCurrent = null;
            notify.current?.(false);
        };
    }, [visible, close]);

    // Placed straight on the element: no render between "opened" and "in place".
    useLayoutEffect(() => {
        const panel = panelRef.current;
        if (!visible || !panel) return;
        if (isPhone) {
            panel.removeAttribute('style');
            return;
        }
        const place = () => {
            const box = (anchor || triggerRef.current)?.getBoundingClientRect();
            if (!box) return;
            if (box.bottom < 0 || box.top > window.innerHeight) return setOpenState(false);
            panel.style.maxHeight = '';
            if (matchWidth) panel.style.minWidth = `${box.width}px`;
            const below = window.innerHeight - box.bottom - GAP * 2;
            const above = box.top - GAP * 2;
            const height = panel.scrollHeight + 2;
            const up = height > below && above > below;
            panel.style.maxHeight = `${Math.max(120, up ? above : below)}px`;
            const width = panel.offsetWidth;
            const left = align === 'end' ? box.right - width : box.left;
            panel.style.left = `${Math.max(GAP, Math.min(left, window.innerWidth - width - GAP))}px`;
            panel.style.top = up ? 'auto' : `${box.bottom + GAP}px`;
            panel.style.bottom = up ? `${window.innerHeight - box.top + GAP}px` : 'auto';
        };
        place();
        const resized = new ResizeObserver(place);
        resized.observe(panel);
        window.addEventListener('resize', place);
        window.addEventListener('scroll', place, true);
        return () => {
            resized.disconnect();
            window.removeEventListener('resize', place);
            window.removeEventListener('scroll', place, true);
        };
    }, [visible, isPhone, align, matchWidth, anchor]);

    useEffect(() => {
        if (!visible) return;
        const panel = panelRef.current;
        (panel?.querySelector<HTMLElement>('[data-autofocus]') || panel)?.focus({ preventScroll: true });
    }, [visible]);

    useEffect(() => {
        if (!visible || !isPhone) return;
        const before = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = before; };
    }, [visible, isPhone]);

    /** The panel lives at the end of the page, so Tab past its edge goes back to the trigger. */
    const onTab = (event: ReactKeyboardEvent) => {
        if (event.key !== 'Tab') return;
        const items = [...(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) || [])].filter(el => el.offsetParent !== null);
        const edge = event.shiftKey ? items[0] : items[items.length - 1];
        if (!edge || document.activeElement === edge || (event.shiftKey && document.activeElement === panelRef.current)) {
            event.preventDefault();
            close();
        }
    };

    return (
        <>
            {trigger({
                ref: node => { triggerRef.current = node; },
                onClick: toggle,
                'aria-expanded': visible,
                'aria-haspopup': kind,
                'aria-controls': visible ? id : undefined,
            }, visible)}
            {visible && createPortal(
                <>
                    {isPhone && <div className="fixed inset-0 z-299 bg-text/50 animate-in fade-in duration-200 dark:bg-background/80" aria-hidden="true" />}
                    <div
                        ref={panelRef}
                        id={id}
                        role={kind === 'dialog' ? 'dialog' : undefined}
                        aria-label={kind === 'dialog' ? label : undefined}
                        aria-modal={isPhone && kind === 'dialog' ? true : undefined}
                        tabIndex={-1}
                        onKeyDown={onTab}
                        className={cn(
                            'fixed z-300 flex flex-col overflow-y-auto overscroll-contain border border-border bg-surface text-text shadow-dropdown outline-none',
                            isPhone
                                ? 'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-2xl border-b-0 pb-[env(safe-area-inset-bottom)] animate-in slide-in-from-bottom duration-250'
                                : cn('rounded-xl animate-in fade-in duration-150', className),
                        )}
                    >
                        {isPhone && (
                            <div className="sticky top-0 z-10 flex shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3">
                                <p className="min-w-0 truncate text-sm font-semibold">{label}</p>
                                <button type="button" onClick={() => close()} aria-label={t('contact.common.close')} className="-m-1.5 rounded-lg p-2.5 text-text-muted hover:bg-surface-hover hover:text-text">
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        )}
                        {typeof children === 'function' ? children(close) : children}
                    </div>
                </>,
                document.body,
            )}
        </>
    );
}
