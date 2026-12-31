import Link from 'next/link';
import Counter from './Counter';
import { cn } from '@/utils/utils';

export interface Stat {
    label: string;
    value: number;
    /** Short context under the number, for example "+12 trong 30 ngày". */
    note?: React.ReactNode;
    href?: string;
    /** The number asks for action, so it is the only one in colour. */
    attention?: boolean;
}

/** The key figures of a page in one ruled row, so they read together and leave room for the work below. */
export default function StatStrip({ stats, className }: { stats: Stat[]; className?: string }) {
    return (
        <dl className={cn('grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border xl:grid-cols-4', className)}>
            {stats.map((s, i) => {
                const body = (
                    <>
                        <dt className="text-[13px] text-text-muted">{s.label}</dt>
                        <dd className={cn('mt-1.5 text-[28px] font-semibold leading-none', s.attention && s.value > 0 ? 'text-warning-600 dark:text-warning-400' : 'text-text')}>
                            <Counter value={s.value} delay={i * 0.05} />
                        </dd>
                        {s.note && <dd className="mt-2 text-xs text-text-muted">{s.note}</dd>}
                    </>
                );
                return s.href
                    ? <Link key={s.label} href={s.href} className="bg-surface px-5 py-4 transition-colors hover:bg-surface-hover focus-visible:-outline-offset-2">{body}</Link>
                    : <div key={s.label} className="bg-surface px-5 py-4">{body}</div>;
            })}
        </dl>
    );
}
