'use client';

import { useEffect, useRef } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { currentLocale } from '@/lib/i18n-label';
import { cn } from '@/utils/utils';

/** A number that runs up once when it becomes visible. Size and colour come from the parent or className. */
export default function Counter({ value, suffix = '', delay = 0, className }: { value: number; suffix?: string; delay?: number; className?: string }) {
    const ref = useRef<HTMLSpanElement>(null);
    const isInView = useInView(ref, { once: true });
    const reduced = useReducedMotion();

    useEffect(() => {
        const node = ref.current;
        if (!node || !isInView) return;
        const show = (n: number) => { node.textContent = Math.round(n).toLocaleString(currentLocale()) + suffix; };
        if (reduced) {
            show(value);
            return;
        }
        const run = animate(0, value, { duration: 1.1, delay, ease: [0.2, 0.7, 0.2, 1], onUpdate: show });
        return () => run.stop();
    }, [isInView, value, suffix, delay, reduced]);

    return <span ref={ref} className={cn('tabular-nums', className)}>0{suffix}</span>;
}
