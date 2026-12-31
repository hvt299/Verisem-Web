import Link from 'next/link';
import { cn } from '@/utils/utils';

interface PanelProps {
    title: string;
    hint?: React.ReactNode;
    /** Link or control on the right of the title. */
    action?: React.ReactNode;
    /** The content touches the edges: tables and row lists. */
    flush?: boolean;
    className?: string;
    children: React.ReactNode;
}

/** One block of a working screen: a plain title row and its content. No icon tile, no status badge. */
export default function Panel({ title, hint, action, flush, className, children }: PanelProps) {
    return (
        <section className={cn('flex min-w-0 flex-col rounded-xl border border-border bg-surface', className)}>
            <div className="flex items-start justify-between gap-4 px-5 pb-3 pt-4">
                <div className="min-w-0">
                    <h2 className="text-[15px] font-semibold text-text">{title}</h2>
                    {hint && <p className="mt-0.5 text-xs leading-5 text-text-muted">{hint}</p>}
                </div>
                {action && <div className="shrink-0">{action}</div>}
            </div>
            <div className={cn('min-h-0 min-w-0 flex-1', flush ? 'border-t border-border' : 'px-5 pb-5')}>{children}</div>
        </section>
    );
}

export function PanelLink({ href, children }: { href: string; children: React.ReactNode }) {
    return <Link href={href} className="text-sm font-medium text-primary-600 underline-offset-4 hover:underline dark:text-primary-400">{children}</Link>;
}
