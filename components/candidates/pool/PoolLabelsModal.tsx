'use client';

import { useState } from 'react';
import { Tag, X, Plus } from 'lucide-react';
import { btnSmall } from '@/components/ui/Dialog';
import { useTranslation } from '@/store/useLanguageStore';
import { PoolCandidate } from '@/types';

export const PRESET_POOL_TAGS = ['Tiềm năng', 'Liên hệ sau'];
const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 40;

interface PoolLabelsModalProps {
    row: PoolCandidate;
    onClose: () => void;
    /** Opens the "do not contact" label, which belongs to the company and needs a reason. */
    onDoNotContact: () => void;
    onSave: (tags: string[], note: string | null) => Promise<boolean>;
}

/** Gắn nhãn ("Tiềm năng", "Liên hệ sau" hoặc nhãn tự đặt) và ghi chú cho một người trong Kho hồ sơ. */
export default function PoolLabelsModal({ row, onClose, onDoNotContact, onSave }: PoolLabelsModalProps) {
    const { t } = useTranslation();
    const [tags, setTags] = useState<string[]>(row.tags || []);
    const [note, setNote] = useState<string>(row.pool_note || '');
    const [custom, setCustom] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const name = row.candidate_info?.full_name || row.display_name || row.filename || 'Ứng viên';

    const toggle = (tag: string) => {
        setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : prev.length >= MAX_TAGS ? prev : [...prev, tag]);
    };

    const addCustom = () => {
        const tag = custom.trim().slice(0, MAX_TAG_LENGTH);
        if (tag && !tags.includes(tag) && tags.length < MAX_TAGS) setTags(prev => [...prev, tag]);
        setCustom('');
    };

    const save = async () => {
        setIsSaving(true);
        const ok = await onSave(tags, note.trim() || null);
        setIsSaving(false);
        if (ok) onClose();
    };

    const choices = Array.from(new Set([...PRESET_POOL_TAGS, ...tags]));

    return (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-xl border border-slate-200 dark:border-slate-700">
                <div className="flex items-start justify-between mb-1">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                        <Tag className="w-5 h-5 text-primary-500 dark:text-primary-400" /> Nhãn hồ sơ
                    </h3>
                    <button onClick={onClose} className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white"><X className="w-5 h-5" /></button>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-5 truncate">{name}</p>

                <div className="flex flex-wrap gap-2 mb-3">
                    {choices.map(tag => {
                        const on = tags.includes(tag);
                        return (
                            <button key={tag} onClick={() => toggle(tag)}
                                className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${on
                                    ? 'bg-primary-600 border-primary-600 text-white'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-primary-400'}`}>
                                {tag}
                            </button>
                        );
                    })}
                </div>

                <div className="flex gap-2 mb-5">
                    <input
                        value={custom}
                        maxLength={MAX_TAG_LENGTH}
                        onChange={(e) => setCustom(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } }}
                        placeholder="Nhãn tự đặt, ví dụ: React, Senior..."
                        className="flex-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-primary-500 text-slate-700 dark:text-white"
                    />
                    <button onClick={addCustom} disabled={!custom.trim() || tags.length >= MAX_TAGS}
                        className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50">
                        <Plus className="w-4 h-4" />
                    </button>
                </div>

                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Ghi chú nội bộ</label>
                <textarea
                    value={note}
                    maxLength={1000}
                    onChange={(e) => setNote(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-primary-500 text-slate-700 dark:text-white resize-none"
                    placeholder="Ví dụ: hẹn liên hệ lại sau Tết"
                />

                <button type="button" onClick={onDoNotContact} className={`${btnSmall} mt-4`}>{t(row.do_not_contact ? 'contact.dnc.view' : 'contact.dnc.mark')}</button>

                <div className="flex justify-end gap-3 mt-5">
                    <button onClick={onClose} disabled={isSaving} className="px-4 py-2 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl disabled:opacity-50">Hủy</button>
                    <button onClick={save} disabled={isSaving}
                        className="px-5 py-2 text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-xl shadow-lg disabled:opacity-70">
                        {isSaving ? 'Đang lưu...' : 'Lưu nhãn'}
                    </button>
                </div>
            </div>
        </div>
    );
}
