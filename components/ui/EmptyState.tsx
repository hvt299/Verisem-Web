import Illustration, { type IllustrationName } from './Illustration';

interface EmptyStateProps {
    art: IllustrationName;
    title: string;
    description?: React.ReactNode;
    /** The next step the user can take from here. */
    action?: React.ReactNode;
    /** Compact is for panels inside a page; the default is for a whole empty page. */
    compact?: boolean;
    className?: string;
}

export function EmptyState({ art, title, description, action, compact, className = '' }: EmptyStateProps) {
    return (
        <div className={`flex flex-col items-center justify-center text-center ${compact ? 'px-4 py-8' : 'rounded-xl border border-border bg-surface px-6 py-14'} ${className}`}>
            <Illustration name={art} className={compact ? 'h-20 w-32' : 'h-28 w-44'} />
            <h3 className={`mt-4 font-semibold text-text ${compact ? 'text-sm' : 'text-lg'}`}>{title}</h3>
            {description && <p className={`mt-1.5 max-w-md text-text-muted ${compact ? 'text-xs leading-5' : 'text-sm leading-6'}`}>{description}</p>}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}

export default EmptyState;
