'use client';

import { useState } from 'react';
import { Layers, Loader2, Pencil, Plus, Trash2, Check, X, Users, Briefcase, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import { companyService, Department } from '@/features/company/company.service';
import { useDepartments } from '@/features/company/useDepartments';
import { RowListSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';

const apiDetail = (error: unknown): string | undefined => {
    const detail = (error as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
    return typeof detail === 'string' ? detail : undefined;
};

/**
 * Phòng ban (P3 nhóm 3, mức tối thiểu): Owner tạo, đổi tên, xóa phòng ban. Phòng ban chỉ là nhãn tổ chức
 * để lọc chiến dịch và nhân sự; quyền vẫn theo phân công chiến dịch. Xếp nhân sự vào phòng ở tab Đội ngũ.
 */
export default function CompanyDepartments() {
    const { departments, isLoading, hasError, refetch } = useDepartments();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [editing, setEditing] = useState<{ id: string; name: string; description: string } | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);

    const create = async () => {
        if (!name.trim()) return toast.error('Vui lòng nhập tên phòng ban');
        setIsCreating(true);
        try {
            await companyService.createDepartment(name.trim(), description.trim());
            toast.success('Đã tạo phòng ban');
            setName('');
            setDescription('');
            await refetch();
        } catch (e) {
            toast.error(apiDetail(e) || 'Không tạo được phòng ban');
        } finally {
            setIsCreating(false);
        }
    };

    const saveEdit = async () => {
        if (!editing) return;
        if (!editing.name.trim()) return toast.error('Tên phòng ban không được để trống');
        setBusyId(editing.id);
        try {
            await companyService.updateDepartment(editing.id, { name: editing.name.trim(), description: editing.description.trim() || null });
            toast.success('Đã cập nhật phòng ban');
            setEditing(null);
            await refetch();
        } catch (e) {
            toast.error(apiDetail(e) || 'Không cập nhật được phòng ban');
        } finally {
            setBusyId(null);
        }
    };

    const remove = async (d: Department) => {
        if (!window.confirm(`Xóa phòng ban "${d.name}"? ${d.member_count} nhân sự và ${d.job_count} chiến dịch sẽ chuyển về "Chưa xếp phòng".`)) return;
        setBusyId(d.id);
        try {
            await companyService.deleteDepartment(d.id);
            toast.success('Đã xóa phòng ban');
            await refetch();
        } catch (e) {
            toast.error(apiDetail(e) || 'Không xóa được phòng ban');
        } finally {
            setBusyId(null);
        }
    };

    if (isLoading) return <RowListSkeleton />;
    if (hasError) return <LoadError onRetry={refetch} />;

    return (
        <div className="space-y-6 animate-in fade-in">
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                <h3 className="font-bold mb-1 flex items-center gap-2 text-slate-800 dark:text-white">
                    <Layers className="w-5 h-5 text-primary-500 dark:text-primary-400" /> Thêm phòng ban
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5" /> Phòng ban dùng để sắp xếp và lọc chiến dịch, nhân sự. Quyền xem và thao tác vẫn theo phân công chiến dịch.
                </p>
                <div className="flex flex-col md:flex-row gap-3">
                    <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} placeholder="Tên phòng ban, ví dụ: Phòng Kỹ thuật"
                        className="flex-1 p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 outline-none focus:border-primary-500" />
                    <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} placeholder="Mô tả (không bắt buộc)"
                        className="flex-1 p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-primary-500" />
                    <button onClick={create} disabled={isCreating}
                        className="px-6 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 flex items-center justify-center gap-2 disabled:opacity-70 shrink-0">
                        {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Thêm
                    </button>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                {departments.length === 0 ? (
                    <div className="text-center py-16 text-slate-500 dark:text-slate-400 text-sm font-medium">Chưa có phòng ban nào.</div>
                ) : (
                    <ul className="divide-y divide-slate-100 dark:divide-slate-700/50">
                        {departments.map(d => (
                            <li key={d.id} className="p-5 flex flex-col md:flex-row md:items-center gap-4">
                                {editing?.id === d.id ? (
                                    <div className="flex-1 flex flex-col md:flex-row gap-2">
                                        <input value={editing.name} maxLength={100} onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                                            className="flex-1 p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold outline-none focus:border-primary-500 text-slate-700 dark:text-slate-200" />
                                        <input value={editing.description} maxLength={500} onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                                            placeholder="Mô tả" className="flex-1 p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-primary-500 text-slate-700 dark:text-slate-200" />
                                    </div>
                                ) : (
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-slate-800 dark:text-white">{d.name}</p>
                                        {d.description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{d.description}</p>}
                                    </div>
                                )}
                                <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                                    <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {d.member_count} nhân sự</span>
                                    <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" /> {d.job_count} chiến dịch</span>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                    {editing?.id === d.id ? (
                                        <>
                                            <button onClick={saveEdit} disabled={busyId === d.id} title="Lưu" className="p-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-700 rounded-lg"><Check className="w-4 h-4" /></button>
                                            <button onClick={() => setEditing(null)} title="Hủy" className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"><X className="w-4 h-4" /></button>
                                        </>
                                    ) : (
                                        <>
                                            <button onClick={() => setEditing({ id: d.id, name: d.name, description: d.description || '' })} title="Sửa" className="p-2 text-slate-500 dark:text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-slate-700 rounded-lg"><Pencil className="w-4 h-4" /></button>
                                            <button onClick={() => remove(d)} disabled={busyId === d.id} title="Xóa" className="p-2 text-slate-500 dark:text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-slate-700 rounded-lg disabled:opacity-50">
                                                {busyId === d.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                                            </button>
                                        </>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
