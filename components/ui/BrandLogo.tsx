import { cn } from '@/utils/utils';

/**
 * Verisem mark: two strokes that meet as a V; the longer right stroke makes it a check mark
 * (verify). The left stroke takes the text colour, so the mark works on light and dark.
 */
export function BrandMark({ size = 28, className, drawing = false }: { size?: number; className?: string; /** Loop the two strokes, for loading screens. */ drawing?: boolean }) {
    return (
        <svg viewBox="2 3 28 24" width={size} height={Math.round((size * 24) / 28)} aria-hidden="true" className={cn('block shrink-0', className)}>
            <path d="M3 7h7.2l5.3 11.6L12.4 26z" fill="currentColor" className={drawing ? 'animate-stroke' : undefined} />
            <path d="M12.4 26 21.8 4H29L19 26z" className={cn('fill-primary-600 dark:fill-primary-400', drawing && 'animate-stroke [animation-delay:180ms]')} />
        </svg>
    );
}

interface BrandLogoProps {
    /** Width of the mark in px; the name scales with it. */
    size?: number;
    /** Mark only, for the collapsed sidebar. */
    markOnly?: boolean;
    className?: string;
}

/** Mark and name. The only way to show the brand: never redraw it with a library icon. */
export default function BrandLogo({ size = 28, markOnly = false, className }: BrandLogoProps) {
    return (
        <span role="img" aria-label="Verisem" className={cn('inline-flex items-center gap-2 text-text', className)}>
            <BrandMark size={size} />
            {!markOnly && (
                <span aria-hidden="true" className="font-bold leading-none tracking-[-0.03em]" style={{ fontSize: Math.round(size * 0.82) }}>
                    Verisem
                </span>
            )}
        </span>
    );
}
