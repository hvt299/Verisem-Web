import toast from 'react-hot-toast';
import { tr } from '@/lib/i18n-label';
import { downloadFile } from '@/utils/download';

/** The CV files of a job (or of the chosen applications) in one .zip, with the Excel list. */
export async function downloadCvZip(jobId: string, jobTitle: string, applicationIds?: string[]) {
    const waiting = toast.loading(tr('contact.download.preparing'));
    const res = await downloadFile(
        { method: 'post', url: `/jobs/${jobId}/cvs/download`, data: { application_ids: applicationIds } },
        tr('contact.download.error'), `CV_${(jobTitle || 'job').replace(/[^\p{L}\p{N}]+/gu, '_')}.zip`);
    toast.dismiss(waiting);
    if (!res) return;
    const failed = Number(res.headers['x-failed-files'] || 0);
    if (failed) toast.error(tr('contact.download.some_failed', { count: failed }), { duration: 6000 });
    else toast.success(tr('contact.download.done'));
}
