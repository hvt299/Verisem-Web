'use client';

import {
    Mail, Phone, GraduationCap, Briefcase, FolderOutput, Eye, FileText,
    Trash2, AlertTriangle, MoreVertical, GitCommitHorizontal, Globe, Check, Tag
} from 'lucide-react';
import { CV, PoolCandidate } from '@/types';
import Menu from '@/components/ui/Menu';
import PoolRowMeta from './PoolRowMeta';

interface CandidateGridViewProps {
    candidates: PoolCandidate[];
    selectedIds: string[];
    onToggleSelect: (id: string) => void;
    onMapToJob: (cvId: string) => void;
    onViewSkills: (cv: CV) => void;
    onEditLabels: (row: PoolCandidate) => void;
    onPreviewCV: (url: string, name: string) => void;
    onDeleteCV: (cvId: string, filename: string) => void;
}

export default function CandidateGridView({ candidates, selectedIds, onToggleSelect, onMapToJob, onViewSkills, onEditLabels, onPreviewCV, onDeleteCV }: CandidateGridViewProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in">
            {candidates.map((cv) => {
                const cInfo = cv.candidate_info || {};
                const rawFilename = cv.filename || 'Ứng viên';
                const cleanName = cInfo.full_name || rawFilename.split('-TopCV')[0].replace(/-/g, ' ');

                const rawSkills = cv.extracted_skills || [];
                const skills = rawSkills.map((s: any) => typeof s === 'string' ? s : s.name).filter(Boolean);
                const hasRedFlag = cInfo.fraud_analysis?.detected === true;

                const isSelected = selectedIds.includes(cv.id);

                return (
                    <div key={cv.pool_key} className={`bg-white dark:bg-slate-900 rounded-3xl border shadow-sm hover:shadow-md transition-all flex flex-col relative group overflow-hidden ${isSelected ? 'border-primary-500 ring-1 ring-primary-500' : 'border-slate-200 dark:border-slate-800 hover:border-primary-400'}`}>

                        {/* Status & Options (Top bar) */}
                        <div className="p-4 pb-0 flex justify-between items-start z-10">
                            {/* Nút Checkbox */}
                            <button
                                role="checkbox" aria-checked={isSelected} aria-label={`Chọn hồ sơ ${rawFilename}`}
                                onClick={() => onToggleSelect(cv.id)}
                                className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${isSelected
                                    ? 'bg-primary-600 border-primary-600 text-white'
                                    : 'border-slate-300 dark:border-slate-600 hover:border-primary-400 bg-white dark:bg-slate-800'
                                    }`}>
                                {isSelected && <Check className="w-3.5 h-3.5" />}
                            </button>

                            <Menu
                                label={cleanName}
                                className="w-56"
                                groups={[
                                    [
                                        !!cv.file_url && { label: 'Xem CV gốc', icon: Eye, onSelect: () => onPreviewCV(cv.file_url!, cv.filename) },
                                        { label: 'Chi tiết phân tích', icon: FileText, onSelect: () => onViewSkills(cv as unknown as CV) },
                                        { label: 'Gắn nhãn, ghi chú', icon: Tag, onSelect: () => onEditLabels(cv) },
                                    ],
                                    [!!cv.hr_cv_id && { label: cv.sources.length > 1 ? 'Xóa bản HR tải lên' : 'Xóa vĩnh viễn', icon: Trash2, danger: true, onSelect: () => onDeleteCV(cv.hr_cv_id!, cv.filename) }],
                                ]}
                                trigger={(props) => (
                                    <button type="button" {...props} title="Thao tác khác" aria-label={`Thao tác khác với ${cleanName}`} className="rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-sunken hover:text-text">
                                        <MoreVertical className="h-4 w-4" />
                                    </button>
                                )}
                            />
                        </div>

                        {/* Profile Info */}
                        <div className="p-5 flex flex-col items-center text-center -mt-2">
                            <div className="relative mb-4">
                                <div className="w-20 h-20 rounded-3xl flex items-center justify-center font-bold text-3xl text-primary-700 dark:text-primary-400 border-4 border-white dark:border-slate-900 shadow-md">
                                    {cleanName.charAt(0).toUpperCase()}
                                </div>
                                {hasRedFlag && (
                                    <div className="absolute -top-2 -right-2 w-7 h-7 bg-rose-500 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-sm" title="Dấu hiệu rủi ro">
                                        <AlertTriangle className="w-4 h-4 text-white" />
                                    </div>
                                )}
                            </div>

                            <h3 className="font-semibold text-lg text-slate-800 dark:text-white line-clamp-1 w-full" title={cleanName}>{cleanName}</h3>
                            <div className="mt-2 w-full"><PoolRowMeta row={cv} compact /></div>

                            {/* Liên hệ & Social */}
                            <div className="flex justify-center items-center gap-2 mt-2">
                                {cInfo.email && (
                                    <a href={`mailto:${cInfo.email}`} title={cInfo.email} className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition-colors">
                                        <Mail className="w-3.5 h-3.5" />
                                    </a>
                                )}
                                {cInfo.phone && (
                                    <a href={`tel:${cInfo.phone}`} title={cInfo.phone} className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition-colors">
                                        <Phone className="w-3.5 h-3.5" />
                                    </a>
                                )}
                                {cInfo.github && (
                                    <a href={`https://${cInfo.github.replace('https://', '')}`} target="_blank" rel="noreferrer" title="GitHub" className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                                        <GitCommitHorizontal className="w-3.5 h-3.5" />
                                    </a>
                                )}
                                {cInfo.linkedin && (
                                    <a href={`https://${cInfo.linkedin.replace('https://', '')}`} target="_blank" rel="noreferrer" title="LinkedIn" className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-blue-600 transition-colors">
                                        <Globe className="w-3.5 h-3.5" />
                                    </a>
                                )}
                            </div>

                            {/* Khối Chỉ số */}
                            <div className="grid grid-cols-2 gap-3 w-full mt-5">
                                <div className="bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-2xl border border-slate-100 dark:border-slate-700/50 flex flex-col items-center justify-center">
                                    <Briefcase className="w-4 h-4 text-slate-500 dark:text-slate-400 mb-1" />
                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{cInfo.years_of_experience || 0} năm</span>
                                </div>
                                <div className="bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-2xl border border-slate-100 dark:border-slate-700/50 flex flex-col items-center justify-center">
                                    <GraduationCap className="w-4 h-4 text-slate-500 dark:text-slate-400 mb-1" />
                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate w-full px-1">{cInfo.education_level || 'N/A'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Skills Tags */}
                        <div className="px-5 pb-4 flex-1">
                            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">Chuyên môn phân tích được</p>
                            <div className="flex flex-wrap gap-1.5">
                                {skills.slice(0, 4).map((skillName: string, idx: number) => (
                                    <span key={idx} className="px-2 py-1 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md text-[11px] font-semibold border border-slate-200 dark:border-slate-700 shadow-sm">
                                        {skillName}
                                    </span>
                                ))}
                                {skills.length > 4 && (
                                    <span onClick={() => onViewSkills(cv as unknown as CV)} className="px-2 py-1 bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 rounded-md text-[11px] font-semibold border border-primary-200 dark:border-primary-500/20 cursor-pointer hover:bg-primary-100 transition-colors shadow-sm">
                                        +{skills.length - 4}
                                    </span>
                                )}
                                {skills.length === 0 && <span className="text-xs text-slate-500 dark:text-slate-400 italic">Chưa có dữ liệu</span>}
                            </div>
                        </div>

                        {/* Footer Action */}
                        <div className="p-5 pt-4 mt-auto border-t border-slate-100 dark:border-slate-800">
                            <button onClick={() => onMapToJob(cv.id)} className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-sm font-semibold text-text transition-colors hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-400">
                                <FolderOutput className="w-4 h-4" /> Đưa vào chiến dịch
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}