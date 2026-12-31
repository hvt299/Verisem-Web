'use client';

import { useSyncExternalStore } from 'react';

const QUERY = '(max-width: 639px)';
const subscribe = (onChange: () => void) => {
    const media = window.matchMedia(QUERY);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
};

/** Below the `sm` breakpoint, where menus become bottom sheets. */
export const useIsPhone = () => useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
