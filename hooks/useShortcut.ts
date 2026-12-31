'use client';

import { useEffect, useRef } from 'react';

/** Handlers of the open page, by shortcut id (constants/shortcuts.ts). */
export const shortcutHandlers = new Map<string, () => void>();

/** The page does this when the shortcut is pressed. Only while the component is on screen. */
export function useShortcut(id: string, handler: () => void) {
    const latest = useRef(handler);
    useEffect(() => { latest.current = handler; });
    useEffect(() => {
        const run = () => latest.current();
        shortcutHandlers.set(id, run);
        return () => { if (shortcutHandlers.get(id) === run) shortcutHandlers.delete(id); };
    }, [id]);
}
