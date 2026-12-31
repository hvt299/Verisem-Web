import { BrandMark } from './BrandLogo';

/** Full-screen wait: the mark draws itself, with one line that says what is happening. */
export default function PageLoader({ label }: { label: string }) {
    return (
        <div role="status" className="fixed inset-0 z-9999 flex flex-col items-center justify-center gap-5 bg-background text-text">
            <BrandMark size={44} drawing />
            <p className="text-sm font-medium text-text-muted">{label}</p>
        </div>
    );
}
