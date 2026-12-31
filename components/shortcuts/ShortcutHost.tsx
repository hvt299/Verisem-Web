'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import QuickSearch from '@/components/search/QuickSearch';
import { roleGroup } from '@/constants/navigation';
import { shortcutsFor } from '@/constants/shortcuts';
import { shortcutHandlers, useShortcut } from '@/hooks/useShortcut';
import { useAuthStore } from '@/store/useAuthStore';
import { useShortcutStore } from '@/store/useShortcutStore';
import ShortcutPanel from './ShortcutPanel';

/** Time to press the second key of "G then D". */
const SEQUENCE_MS = 1200;

const isTyping = (target: EventTarget | null) => target instanceof HTMLElement && (
    target.isContentEditable || target.matches('textarea, select, [role="textbox"], [role="combobox"], input:not([type="checkbox"], [type="radio"], [type="button"], [type="submit"])')
);

/** A dialog, a menu or the phone sidebar covers the page: its keys belong to it. */
const isCovered = () => [...document.querySelectorAll<HTMLElement>('[role="dialog"], [role="menu"], .fixed.inset-0')]
    .some(el => el.getClientRects().length > 0 && getComputedStyle(el).pointerEvents !== 'none');

/** Listens for the shortcuts of constants/shortcuts.ts on every signed-in page. */
export default function ShortcutHost() {
    const router = useRouter();
    const group = roleGroup(useAuthStore(s => s.user?.role));
    const { panel, openPanel, singleKeys } = useShortcutStore();
    const first = useRef<{ key: string; at: number } | null>(null);

    useShortcut('search', () => openPanel('search'));
    useShortcut('help', () => openPanel('help'));
    useShortcut('focus_search', () => {
        const field = [...document.querySelectorAll<HTMLInputElement>('main [data-page-search], main input[type="search"]')].find(el => el.offsetParent !== null);
        if (!field) return openPanel('search');
        field.focus();
        field.select();
    });

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            // 229: the key went to a Vietnamese (or other) input method.
            if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.altKey) return;
            const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
            const withCtrl = event.ctrlKey || event.metaKey;
            const list = shortcutsFor(group);

            if (withCtrl) {
                const match = !event.shiftKey && list.find(s => s.ctrl && s.keys[0] === key);
                if (!match || (isCovered() && panel !== 'search')) return;
                event.preventDefault();
                if (panel === 'search') openPanel(null);
                else shortcutHandlers.get(match.id)?.();
                return;
            }
            if (!singleKeys || event.repeat && key !== 'j' && key !== 'k' || isTyping(event.target) || isCovered()) return;

            const before = first.current && Date.now() - first.current.at < SEQUENCE_MS ? first.current.key : null;
            first.current = null;
            const run = (keys: string[]) => {
                const match = list.find(s => !s.ctrl && s.keys.join(' ') === keys.join(' ') && (s.href || shortcutHandlers.has(s.id)));
                if (!match) return false;
                event.preventDefault();
                if (match.href) router.push(match.href);
                else shortcutHandlers.get(match.id)?.();
                return true;
            };
            if (before && run([before, key])) return;
            if (run([key])) return;
            if (list.some(s => s.keys.length > 1 && s.keys[0] === key)) first.current = { key, at: Date.now() };
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [group, panel, openPanel, singleKeys, router]);

    if (panel === 'search') return <QuickSearch onClose={() => openPanel(null)} />;
    if (panel === 'help') return <ShortcutPanel onClose={() => openPanel(null)} />;
    return null;
}
