'use client';

import { useCallback, useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
const subscribe = (onChange: () => void) => {
    listeners.add(onChange);
    return () => { listeners.delete(onChange); };
};

/** A small choice remembered on this device (localStorage). null until something was chosen. */
export function useStoredValue(key: string): [string | null, (value: string) => void] {
    const value = useSyncExternalStore(subscribe, () => { try { return localStorage.getItem(key); } catch { return null; } }, () => null);
    const set = useCallback((next: string) => {
        try { localStorage.setItem(key, next); } catch { /* private mode: the choice is not kept */ }
        listeners.forEach(tell => tell());
    }, [key]);
    return [value, set];
}
