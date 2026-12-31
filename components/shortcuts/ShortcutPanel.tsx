'use client';

import Dialog from '@/components/ui/Dialog';
import { roleGroup } from '@/constants/navigation';
import { shortcutsFor, type Shortcut } from '@/constants/shortcuts';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { useShortcutStore } from '@/store/useShortcutStore';
import { cn } from '@/utils/utils';
import Kbd from './Kbd';

const AREAS: Shortcut['area'][] = ['general', 'go', 'schedule', 'candidates'];

/** The list of shortcuts of the role, read from constants/shortcuts.ts, and the switch for one-key shortcuts. */
export default function ShortcutPanel({ onClose }: { onClose: () => void }) {
    const { t } = useTranslation();
    const list = shortcutsFor(roleGroup(useAuthStore(s => s.user?.role)));
    const { singleKeys, setSingleKeys } = useShortcutStore();

    return (
        <Dialog title={t('search.shortcuts.title')} subtitle={t('search.shortcuts.subtitle')} onClose={onClose} wide>
            <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
                {AREAS.map(area => {
                    const rows = list.filter(s => s.area === area);
                    return rows.length > 0 && (
                        <section key={area}>
                            <h4 className="text-xs font-semibold text-text-muted">{t(`search.shortcuts.area_${area}`)}</h4>
                            <dl className="mt-1 divide-y divide-border">
                                {rows.map(shortcut => (
                                    <div key={shortcut.id} className={cn('flex items-center justify-between gap-4 py-2 text-sm', !singleKeys && !shortcut.ctrl && 'opacity-50')}>
                                        <dt>{t(`search.shortcuts.${shortcut.id}`)}</dt>
                                        <dd><Kbd shortcut={shortcut} /></dd>
                                    </div>
                                ))}
                            </dl>
                        </section>
                    );
                })}
            </div>
            <label className="mt-6 flex cursor-pointer items-start justify-between gap-6 border-t border-border pt-4">
                <span>
                    <span className="block text-sm font-semibold">{t('search.shortcuts.toggle')}</span>
                    <span className="mt-0.5 block text-sm text-text-muted">{t('search.shortcuts.toggle_hint')}</span>
                </span>
                <span className="relative mt-0.5 inline-flex shrink-0">
                    <input type="checkbox" role="switch" checked={singleKeys} onChange={e => setSingleKeys(e.target.checked)} className="peer sr-only" />
                    <span className="h-6 w-11 rounded-full bg-border-hover transition-colors peer-checked:bg-primary-600 peer-focus-visible:ring-2 peer-focus-visible:ring-primary-500 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface" />
                    <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform peer-checked:translate-x-5" />
                </span>
            </label>
        </Dialog>
    );
}
