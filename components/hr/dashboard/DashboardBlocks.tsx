import Link from 'next/link';
import { APPLICATION_STATUS_CONFIG } from '@/constants/application.constants';
import { ROUTES } from '@/constants/routes';
import { EmptyState } from '@/components/ui/EmptyState';

/** Campaigns with their hiring progress. Shared by the owner and the member dashboard. */
export function CampaignTable({ jobs, emptyTitle, emptyHint }: { jobs: any[]; emptyTitle: string; emptyHint: string }) {
    if (jobs.length === 0) return <EmptyState compact art="jobs" title={emptyTitle} description={emptyHint} />;

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-140 text-left text-sm">
                <thead>
                    <tr className="border-b border-border text-xs text-text-muted">
                        <th className="px-5 py-2.5 font-medium">Chiến dịch</th>
                        <th className="px-3 py-2.5 text-right font-medium">Tổng CV</th>
                        <th className="px-3 py-2.5 text-right font-medium">CV mới</th>
                        <th className="px-3 py-2.5 text-right font-medium">Đã tuyển</th>
                        <th className="px-5 py-2.5 font-medium">Tiến độ</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-border">
                    {jobs.map((job: any) => {
                        const progress = job.target_hiring > 0 ? Math.min(100, (job.current_hired / job.target_hiring) * 100) : 0;
                        return (
                            <tr key={job.job_id} className="transition-colors hover:bg-surface-hover">
                                <td className="px-5 py-3">
                                    <Link href={ROUTES.HR_JOB_DETAIL(job.job_id)} className="font-medium text-text underline-offset-4 hover:text-primary-600 hover:underline dark:hover:text-primary-400">{job.title}</Link>
                                </td>
                                <td className="px-3 py-3 text-right text-text-muted">{job.total_cvs}</td>
                                <td className={`px-3 py-3 text-right ${job.new_cvs > 0 ? 'font-semibold text-primary-600 dark:text-primary-400' : 'text-text-subtle'}`}>{job.new_cvs > 0 ? `+${job.new_cvs}` : 0}</td>
                                <td className="px-3 py-3 text-right text-text">{job.current_hired}<span className="text-text-subtle"> / {job.target_hiring > 0 ? job.target_hiring : '∞'}</span></td>
                                <td className="px-5 py-3">
                                    <div className="flex items-center gap-3">
                                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-sunken">
                                            <div className="animate-grow h-full rounded-full bg-primary-600 dark:bg-primary-400" style={{ width: `${progress}%` }} />
                                        </div>
                                        <span className="w-9 text-right text-xs text-text-muted">{progress.toFixed(0)}%</span>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

/** Latest applications: who, for what, where they are, and the match score. */
export function RecentApplicantList({ applications }: { applications: any[] }) {
    if (applications.length === 0) return <EmptyState compact art="people" title="Chưa có ứng viên mới" description="Hồ sơ ứng tuyển mới sẽ xuất hiện tại đây." />;

    return (
        <ul className="max-h-110 divide-y divide-border overflow-y-auto">
            {applications.map((app: any) => {
                const config = APPLICATION_STATUS_CONFIG[app.status] || APPLICATION_STATUS_CONFIG['new'];
                return (
                    <li key={app.id}>
                        <Link href={ROUTES.HR_JOB_DETAIL(app.job_id)} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-hover focus-visible:-outline-offset-2">
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium text-text">{app.candidate_name}</span>
                                <span className="mt-0.5 block truncate text-xs text-text-muted">{app.job_title}</span>
                            </span>
                            <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium ${config.color}`}>{config.label}</span>
                            <span className="w-10 shrink-0 text-right text-sm font-semibold text-text" title="Độ phù hợp do AI chấm">{app.ai_score != null ? `${app.ai_score.toFixed(0)}đ` : '–'}</span>
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}
