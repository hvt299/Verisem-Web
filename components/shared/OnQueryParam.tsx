'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';

function Watcher({ name, onValue }: { name: string; onValue: (value: string) => void }) {
    const params = useSearchParams();
    const value = params.get(name);
    const callback = useRef(onValue);
    useEffect(() => { callback.current = onValue; });
    // `params` also changes when the same link is opened again from the notification bell.
    useEffect(() => { if (value) callback.current(value); }, [value, params]);
    return null;
}

/** Calls onValue when the page is opened with ?name=..., e.g. from a notification. */
export default function OnQueryParam(props: { name: string; onValue: (value: string) => void }) {
    return <Suspense fallback={null}><Watcher {...props} /></Suspense>;
}
