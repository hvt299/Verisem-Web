import { cn } from '@/utils/utils';

/**
 * Verisem mark: a V that is also a check mark, laid on a highlighter bar.
 * The V uses currentColor; the bar is always the highlight token.
 */
export function BrandMark({ size = 28, className }: { size?: number; className?: string }) {
    return (
        <svg
            viewBox="0 0 32 32"
            width={size}
            height={size}
            aria-hidden="true"
            className={cn('block shrink-0', className)}
        >
            <rect x="1" y="17" width="30" height="9" rx="1" className="fill-highlight" />
            <path
                d="M5.5 11.5L13.5 26 27 5"
                fill="none"
                stroke="currentColor"
                strokeWidth="4.5"
                strokeLinecap="square"
                strokeLinejoin="miter"
            />
        </svg>
    );
}

/** Lower-case wordmark; the dot of the i is a highlighter square. */
export function BrandWordmark({ className }: { className?: string }) {
    return (
        <span className={cn('font-semibold leading-none tracking-[-0.03em]', className)}>
            ver
            <span className="relative inline-block">
                {'ı'}
                <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-[0.02em] h-[0.2em] w-[0.2em] -translate-x-1/2 rounded-[1px] bg-highlight ring-[0.03em] ring-current"
                />
            </span>
            sem
        </span>
    );
}

interface BrandLogoProps {
    /** Height of the mark in px. The wordmark scales with it. */
    size?: number;
    variant?: 'lockup' | 'mark' | 'wordmark';
    className?: string;
}

export default function BrandLogo({ size = 28, variant = 'lockup', className }: BrandLogoProps) {
    return (
        <span
            role="img"
            aria-label="Verisem"
            className={cn('inline-flex items-center gap-2 text-ink', className)}
        >
            {variant !== 'wordmark' && <BrandMark size={size} />}
            {variant !== 'mark' && (
                <span style={{ fontSize: Math.round(size * 0.86) }}>
                    <BrandWordmark />
                </span>
            )}
        </span>
    );
}
