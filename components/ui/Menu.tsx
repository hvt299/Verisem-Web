'use client';

import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { Check, type LucideIcon } from 'lucide-react';
import Popover, { type PopoverProps } from './Popover';
import { cn } from '@/utils/utils';

export interface MenuItem {
    label: string;
    icon?: LucideIcon;
    href?: string;
    onSelect?: () => void;
    disabled?: boolean;
    /** Set on the options of a choice (language): the current one carries a check mark. */
    checked?: boolean;
    /** Deletes or cancels something. Goes last, in its own group. */
    danger?: boolean;
    /** Short note on the right: a count, a shortcut. */
    hint?: ReactNode;
}

/** Leaves room for conditions: `isOwner && { … }`. */
export type MenuGroup = (MenuItem | false | null | undefined)[];

interface MenuProps extends Omit<PopoverProps, 'children' | 'kind'> {
    /** Items by group, a line between groups. Keep a menu to about six items, the dangerous one last. */
    groups: MenuGroup[];
    /** Shown above the items: who is signed in, the current plan. */
    header?: ReactNode;
    /** Shown under the items: why something is missing. */
    note?: ReactNode;
}

/** A list of actions in the shared popover: arrows, Home, End and the first letter move between items. */
export default function Menu({ groups, header, note, className, label, ...popover }: MenuProps) {
    const listRef = useRef<HTMLDivElement>(null);
    const shown = groups.map(group => group.filter((item): item is MenuItem => !!item)).filter(group => group.length > 0);

    const onKeyDown = (event: KeyboardEvent, close: () => void) => {
        // Items are reached with the arrows; Tab leaves the menu.
        if (event.key === 'Tab') {
            event.preventDefault();
            event.stopPropagation();
            return close();
        }
        const items = [...(listRef.current?.querySelectorAll<HTMLElement>('[data-menu-item]:not([aria-disabled="true"])') || [])];
        if (!items.length) return;
        const at = items.indexOf(document.activeElement as HTMLElement);
        let next: HTMLElement | undefined;
        if (event.key === 'ArrowDown') next = items[(at + 1) % items.length];
        else if (event.key === 'ArrowUp') next = items[(at <= 0 ? items.length : at) - 1];
        else if (event.key === 'Home') next = items[0];
        else if (event.key === 'End') next = items[items.length - 1];
        else if (event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey) {
            const letter = event.key.toLowerCase();
            next = [...items.slice(at + 1), ...items.slice(0, at + 1)].find(el => el.dataset.label?.toLowerCase().startsWith(letter));
        }
        if (!next) return;
        event.preventDefault();
        next.focus();
    };

    return (
        <Popover {...popover} label={label} kind="menu" className={cn('w-56', className)}>
            {close => (
                <>
                    {header}
                    <div ref={listRef} role="menu" aria-label={label} onKeyDown={event => onKeyDown(event, close)} className="p-1.5">
                        {shown.map((group, index) => (
                            <div key={index} role="group" className={index > 0 ? 'mt-1.5 border-t border-border pt-1.5' : undefined}>
                                {group.map((item, position) => {
                                    const Icon = item.icon;
                                    const props = {
                                        role: item.checked === undefined ? 'menuitem' : 'menuitemradio',
                                        'aria-checked': item.checked,
                                        'aria-disabled': item.disabled || undefined,
                                        'data-menu-item': '',
                                        'data-label': item.label,
                                        'data-autofocus': index === 0 && position === 0 ? '' : undefined,
                                        tabIndex: -1,
                                        className: cn(
                                            'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium outline-none transition-colors sm:py-2',
                                            item.danger
                                                ? 'text-error-600 hover:bg-error-50 focus-visible:bg-error-50 dark:text-error-400 dark:hover:bg-error-500/10 dark:focus-visible:bg-error-500/10'
                                                : 'text-text hover:bg-surface-hover focus-visible:bg-surface-hover',
                                            'focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500',
                                            item.disabled && 'pointer-events-none opacity-50',
                                        ),
                                    } as const;
                                    const content = (
                                        <>
                                            {Icon && <Icon className={cn('h-4 w-4 shrink-0', !item.danger && 'text-text-muted')} aria-hidden="true" />}
                                            <span className="min-w-0 flex-1">{item.label}</span>
                                            {item.hint != null && <span className="shrink-0 text-xs font-medium tabular-nums text-text-muted">{item.hint}</span>}
                                            {item.checked && <Check className="h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" aria-hidden="true" />}
                                        </>
                                    );
                                    const select = () => { if (!item.disabled) { close(); item.onSelect?.(); } };
                                    return item.href && !item.disabled
                                        ? <Link key={item.label} href={item.href} onClick={select} {...props}>{content}</Link>
                                        : <button key={item.label} type="button" onClick={select} {...props}>{content}</button>;
                                })}
                            </div>
                        ))}
                        {note && <p className="px-3 py-2 text-xs leading-5 text-text-muted">{note}</p>}
                    </div>
                </>
            )}
        </Popover>
    );
}
