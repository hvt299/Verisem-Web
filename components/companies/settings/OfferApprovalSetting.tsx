'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { workspaceService } from '@/features/workspace/workspace.service';
import { useWorkspace, WORKSPACE_KEY } from '@/features/workspace/useWorkspace';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';

/** Owner only: members' offers wait for an Owner before the candidate sees them. */
export default function OfferApprovalSetting() {
    const { t } = useTranslation();
    const { data } = useWorkspace();
    const client = useQueryClient();
    const [isSaving, setIsSaving] = useState(false);

    const change = async (enabled: boolean) => {
        setIsSaving(true);
        try {
            toast.success((await workspaceService.setOfferApproval(enabled)).message);
            await client.invalidateQueries({ queryKey: WORKSPACE_KEY });
        } catch (e) {
            toast.error(apiError(e, t('contact.approval.setting_error')));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-border bg-surface p-4 text-text">
            <span>
                <span className="block text-sm font-semibold">{t('contact.approval.setting')}</span>
                <span className="mt-1 block text-sm text-text-muted">{t('contact.approval.setting_hint')}</span>
            </span>
            <input type="checkbox" role="switch" checked={!!data?.offer_approval} disabled={!data || isSaving} onChange={e => change(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-primary-600" />
        </label>
    );
}
