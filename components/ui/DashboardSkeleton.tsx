import { Skeleton } from './Skeleton';

/** Outline of a dashboard while its data loads, so the page does not jump when it arrives. */
export default function DashboardSkeleton({ label }: { label: string }) {
    return (
        <div className="space-y-6" role="status" aria-label={label}>
            <div className="space-y-2.5"><Skeleton className="h-7 w-64" /><Skeleton className="h-4 w-96 max-w-full" /></div>
            <Skeleton className="h-24 rounded-xl" />
            <div className="grid gap-6 xl:grid-cols-3"><Skeleton className="h-80 rounded-xl xl:col-span-2" /><Skeleton className="h-80 rounded-xl" /></div>
        </div>
    );
}
