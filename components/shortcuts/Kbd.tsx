import { keyNames, type Shortcut } from '@/constants/shortcuts';

export default function Kbd({ shortcut }: { shortcut: Pick<Shortcut, 'keys' | 'ctrl'> }) {
    return (
        <span className="inline-flex shrink-0 items-center gap-1">
            {keyNames(shortcut).map((name, index) => (
                <kbd key={index} className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-surface-sunken px-1.5 font-sans text-[11px] font-medium text-text-muted">{name}</kbd>
            ))}
        </span>
    );
}
