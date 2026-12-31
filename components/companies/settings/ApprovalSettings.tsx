'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { workspaceService } from '@/features/workspace/workspace.service';
import { useWorkspace, WORKSPACE_KEY } from '@/features/workspace/useWorkspace';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';

/** Owner only: members' new jobs and offers wait for an Owner before anybody outside sees them. */
export default function ApprovalSettings() {
    const { t } = useTranslation();
    const { data } = useWorkspace();
    const client = useQueryClient();
    const [isSaving, setIsSaving] = useState(false);
    const rules = [
        { key: 'job', on: data?.job_approval, save: workspaceService.setJobApproval, title: 'contact.posting.setting', hint: 'contact.posting.setting_hint' },
        { key: 'offer', on: data?.offer_approval, save: workspaceService.setOfferApproval, title: 'contact.approval.setting', hint: 'contact.approval.setting_hint' },
    ];

    const change = async (save: typeof workspaceService.setJobApproval, enabled: boolean) => {
        setIsSaving(true);
        try {
            toast.success((await save(enabled)).message);
            await client.invalidateQueries({ queryKey: WORKSPACE_KEY });
        } catch (e) {
            toast.error(apiError(e, t('contact.approval.setting_error')));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="divide-y divide-border rounded-lg border border-border bg-surface text-text">
            {rules.map(rule => (
                <label key={rule.key} className="flex cursor-pointer items-start justify-between gap-4 p-4">
                    <span>
                        <span className="block text-sm font-semibold">{t(rule.title)}</span>
                        <span className="mt-1 block text-sm text-text-muted">{t(rule.hint)}</span>
                    </span>
                    <input type="checkbox" role="switch" checked={!!rule.on} disabled={!data || isSaving} onChange={e => change(rule.save, e.target.checked)}
                        className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-primary-600" />
                </label>
            ))}
        </div>
    );
}
