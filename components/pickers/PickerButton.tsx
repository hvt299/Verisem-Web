'use client';

import { ChevronDown } from 'lucide-react';
import type { TriggerProps } from '@/components/ui/Popover';
import { cn } from '@/utils/utils';

/** The closed state of a picker: looks like an input, says what is chosen. */
export default function PickerButton({ trigger, open, id, label, text, isEmpty, more = 0, disabled, bare = false, className }: {
    trigger: TriggerProps; open: boolean; id?: string; label: string; text: string; isEmpty: boolean;
    /** Chosen values that do not fit in the text: "+2". */
    more?: number;
    disabled?: boolean;
    /** No border: the picker sits inside a search bar that has its own. */
    bare?: boolean;
    className?: string;
}) {
    return (
        <button
            type="button" id={id} disabled={disabled} {...trigger} aria-label={`${label}: ${text}${more > 0 ? ` +${more}` : ''}`}
            className={cn(
                'flex w-full min-w-0 items-center justify-between gap-2 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                !bare && cn('min-h-11 rounded-xl border bg-input-bg px-3.5 py-2.5', open ? 'border-input-focus' : 'border-input-border enabled:hover:border-border-hover'),
                className,
            )}
        >
            <span className={cn('min-w-0 truncate', isEmpty ? 'text-text-muted' : 'font-medium text-text')}>{text}</span>
            <span className="flex shrink-0 items-center gap-1.5">
                {more > 0 && <span className="rounded-md bg-primary-50 px-1.5 py-0.5 text-xs font-semibold tabular-nums text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">+{more}</span>}
                <ChevronDown className={cn('h-4 w-4 text-text-muted transition-transform duration-150', open && 'rotate-180')} aria-hidden="true" />
            </span>
        </button>
    );
}
