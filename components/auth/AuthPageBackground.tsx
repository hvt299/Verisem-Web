
export default function AuthPageBackground() {
    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">



            {/* Bottom fade */}
            <div className="absolute inset-x-0 bottom-0 h-48 bg-linear-to-t from-slate-50 via-slate-50/65 to-transparent dark:from-slate-950 dark:via-slate-950/65 pointer-events-none" />
        </div>
    );
}
