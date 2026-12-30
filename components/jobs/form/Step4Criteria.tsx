'use client';

import { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Info, X } from 'lucide-react';
import { EDUCATION_LEVELS, GENDER_OPTIONS } from '@/constants/job.constants';
import { JobFormData, FilterRequirement } from '@/types';
import AsyncSelect from 'react-select/async';
import { systemService } from '@/features/system/system.service';
import ScreeningQuestionsEditor from '@/components/jobs/form/ScreeningQuestionsEditor';
import { inputClass, labelClass } from '@/components/ui/Dialog';
import { useTranslation } from '@/store/useLanguageStore';

interface Step4Props {
    formData: JobFormData;
    setFormData: (data: JobFormData) => void;
}

type RequirementField = 'languages' | 'required_certifications';

export default function Step4Criteria({ formData, setFormData }: Step4Props) {
    const { t } = useTranslation();
    const [certInput, setCertInput] = useState('');
    const [majorInput, setMajorInput] = useState('');
    const [languageInput, setLanguageInput] = useState('');
    const [showKnockoutInfo, setShowKnockoutInfo] = useState(false);

    const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    const asyncSelectStyles = {
        control: (base: any) => ({ ...base, background: 'transparent', borderColor: 'transparent', boxShadow: 'none', minHeight: '36px', '&:hover': { borderColor: 'transparent' } }),
        menu: (base: any) => ({ ...base, zIndex: 9999, backgroundColor: isDark ? '#222c42' : '#ffffff', border: `1px solid ${isDark ? '#313b50' : '#dee3eb'}` }),
        option: (base: any, state: any) => ({ ...base, cursor: 'pointer', fontSize: '13px', backgroundColor: state.isFocused ? (isDark ? '#313b50' : '#f1f5fe') : 'transparent', color: isDark ? '#f6f8fb' : '#222c42' }),
        singleValue: (base: any) => ({ ...base, color: isDark ? '#f6f8fb' : '#222c42', fontSize: '13px', fontWeight: 600 }),
        input: (base: any) => ({ ...base, color: isDark ? '#f6f8fb' : '#222c42', margin: 0, padding: 0 }),
        placeholder: (base: any) => ({ ...base, fontSize: '13px' })
    };

    
    const loadLanguageOptions = async (inputValue: string) => {
        if (!inputValue.trim()) return [];
        const data = await systemService.searchLanguages(inputValue);
        return data.map((item: any) => ({ value: item.id, label: item.canonical_name }));
    };

    const loadCertOptions = async (inputValue: string) => {
        if (!inputValue.trim()) return [];
        const data = await systemService.searchCertifications(inputValue);
        return data.map((item: any) => ({ value: item.id, label: item.canonical_name }));
    };

    const languages = formData.languages || [];
    const certifications = formData.required_certifications || [];
    const majors = formData.education?.preferred_majors || [];

    const knockoutCount = useMemo(() => {
        return [...languages, ...certifications].filter((item) => item.is_knockout).length;
    }, [languages, certifications]);

    const updateEducation = (data: Partial<JobFormData['education']>) => {
        setFormData({
            ...formData,
            education: {
                ...formData.education,
                ...data
            }
        });
    };

    const addMajor = () => {
        const value = majorInput.trim();

        if (!value || majors.includes(value)) return;

        updateEducation({
            preferred_majors: [...majors, value]
        });

        setMajorInput('');
    };

    const removeMajor = (index: number) => {
        updateEducation({
            preferred_majors: majors.filter((_, i) => i !== index)
        });
    };

    const addFilterRequirement = (
        field: RequirementField,
        value: string
    ) => {
        const normalizedValue = value.trim();

        if (!normalizedValue) return;

        const currentItems = formData[field] || [];

        if (
            currentItems.some(
                (item) =>
                    item.name.toLowerCase() === normalizedValue.toLowerCase()
            )
        ) {
            return;
        }

        setFormData({
            ...formData,
            [field]: [
                ...currentItems,
                {
                    name: normalizedValue,
                    is_knockout: true
                }
            ]
        });
    };

    const removeFilterRequirement = (
        field: RequirementField,
        index: number
    ) => {
        const currentItems = formData[field] || [];

        setFormData({
            ...formData,
            [field]: currentItems.filter((_, i) => i !== index)
        });
    };

    const toggleKnockout = (
        field: RequirementField,
        index: number
    ) => {
        const currentItems = [...(formData[field] || [])];

        currentItems[index] = {
            ...currentItems[index],
            is_knockout: !currentItems[index].is_knockout
        };

        setFormData({
            ...formData,
            [field]: currentItems
        });
    };

    const handleTagInput = (
        event: React.KeyboardEvent<HTMLInputElement>,
        field: RequirementField,
        value: string,
        clear: () => void
    ) => {
        if (event.key !== 'Enter' && event.key !== ',') return;

        event.preventDefault();

        const normalizedValue = value.trim();

        if (!normalizedValue) return;

        addFilterRequirement(field, normalizedValue);
        clear();
    };

    const renderRequirementTags = (
        field: RequirementField,
        items: FilterRequirement[],
        emptyText: string,
        loadOptions?: any
    ) => (
        <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
            {items.length > 0 && (
                <div className="flex flex-wrap gap-2 p-3 pb-2">
                    {items.map((item, index) => (
                        <div
                            key={`${item.name}-${index}`}
                            className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 pl-2.5 pr-1.5 py-1.5 dark:border-slate-700 dark:bg-slate-800"
                        >
                            <span className="max-w-55 truncate text-xs font-semibold text-slate-700 dark:text-slate-200">
                                {item.name}
                            </span>

                            <button
                                type="button"
                                onClick={() => toggleKnockout(field, index)}
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${item.is_knockout
                                        ? 'border-rose-500 bg-rose-500 text-white'
                                        : 'border-slate-300 bg-white text-transparent hover:border-rose-300 dark:border-slate-600 dark:bg-slate-900'
                                    }`}
                                title={
                                    item.is_knockout
                                        ? 'Đang là tiêu chí loại trực tiếp'
                                        : 'Đặt làm tiêu chí loại trực tiếp'
                                }
                            >
                                <Check className="h-3 w-3" strokeWidth={3} />
                            </button>

                            <button
                                type="button"
                                onClick={() => removeFilterRequirement(field, index)}
                                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-slate-500 dark:text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-900/20"
                                aria-label={`Xóa ${item.name}`}
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <div className={`${items.length > 0 ? 'border-t border-slate-100 dark:border-slate-800' : ''} px-3 py-2.5`}>
                <AsyncSelect
                    cacheOptions
                    defaultOptions={false}
                    loadOptions={loadOptions}
                    placeholder={emptyText}
                    noOptionsMessage={({ inputValue }) => inputValue ? 'Không tìm thấy dữ liệu' : 'Gõ để tìm...'}
                    onChange={(selected: any) => {
                        if (selected) {
                            // Using the existing handleTagInput logic for adding
                            const fakeEvent = { currentTarget: { value: selected.label }, preventDefault: () => {} } as any;
                            handleTagInput(fakeEvent, field, selected.label, () => {});
                        }
                    }}
                    value={null}
                    styles={asyncSelectStyles}
                />
            </div>
        </div>
    );

    return (
        <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
            {/* HEADER */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-700">
                <div className="flex items-start gap-3">

                    <div>
                        <h2 className="text-xl font-semibold text-slate-800 dark:text-white">
                            Tiêu chí sàng lọc
                        </h2>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Xác định các điều kiện cơ bản để hệ thống lọc và đánh giá ứng viên.
                        </p>
                    </div>
                </div>

                <div className="hidden sm:block shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Tiêu chí loại trực tiếp
                    </p>

                    <p className="mt-0.5 text-sm font-semibold text-rose-600 dark:text-rose-400">
                        {knockoutCount} tiêu chí
                    </p>
                </div>
            </div>

            {/* BASIC CRITERIA */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-sm font-semibold text-slate-800 dark:text-white">
                                Thông tin cơ bản
                            </h3>

                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                Các điều kiện nền tảng của vị trí tuyển dụng.
                            </p>
                        </div>

                        <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                            Cơ bản
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2">
                    <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Kinh nghiệm tối thiểu
                        </label>

                        <div className="relative">
                            <input
                                type="number"
                                step="0.1"
                                min="0"
                                value={formData.min_yoe ?? 0}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        min_yoe:
                                            e.target.value === ''
                                                ? 0
                                                : Number(e.target.value)
                                    })
                                }
                                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 pr-16 text-sm font-medium text-slate-700 outline-none transition-all focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:focus:bg-slate-900"
                            />

                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 dark:text-slate-400">
                                năm
                            </span>
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Giới tính
                        </label>

                        <select
                            value={formData.gender_requirement || ''}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    gender_requirement: e.target.value
                                })
                            }
                            className="h-11 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 outline-none transition-all focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:focus:bg-slate-900"
                        >
                            {GENDER_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {formData.gender_requirement && formData.gender_requirement !== 'Không yêu cầu' && (
                        <div className="sm:col-span-2">
                            <label htmlFor="gender-reason" className={labelClass}>{t('contact.gender.reason')}</label>
                            <input
                                id="gender-reason"
                                value={formData.gender_reason}
                                maxLength={300}
                                onChange={(e) => setFormData({ ...formData, gender_reason: e.target.value })}
                                placeholder={t('contact.gender.placeholder')}
                                className={inputClass}
                            />
                            <p className="mt-1.5 text-xs text-text-muted">{t('contact.gender.hint')}</p>
                        </div>
                    )}
                </div>
            </section>

            {/* EDUCATION */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-white">
                        Học vấn & chuyên ngành
                    </h3>

                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Thiết lập trình độ tối thiểu và các chuyên ngành ưu tiên.
                    </p>
                </div>

                <div className="space-y-4 p-5">
                    <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Trình độ tối thiểu
                        </label>

                        <select
                            value={formData.education?.min_level || ''}
                            onChange={(e) =>
                                updateEducation({
                                    min_level: e.target.value
                                })
                            }
                            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 outline-none transition-all focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:focus:bg-slate-900 md:w-1/2"
                        >
                            {EDUCATION_LEVELS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Chuyên ngành ưu tiên
                        </label>

                        <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                            {majors.length > 0 && (
                                <div className="flex flex-wrap gap-2 p-3 pb-2">
                                    {majors.map((major, index) => (
                                        <span
                                            key={`${major}-${index}`}
                                            className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-emerald-100 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-900/20 dark:text-emerald-400"
                                        >
                                            <span className="max-w-60 truncate">
                                                {major}
                                            </span>

                                            <button
                                                type="button"
                                                onClick={() => removeMajor(index)}
                                                className="text-emerald-400 transition-colors hover:text-rose-500"
                                                aria-label={`Xóa ${major}`}
                                            >
                                                <X className="h-3.5 w-3.5" />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}

                            <div className={`${majors.length > 0 ? 'border-t border-slate-100 dark:border-slate-800' : ''} px-3 py-2.5`}>
                                <input
                                    type="text"
                                    value={majorInput}
                                    onChange={(e) => setMajorInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key !== 'Enter' && e.key !== ',') return;

                                        e.preventDefault();
                                        addMajor();
                                    }}
                                    className="w-full bg-transparent p-1 text-sm text-slate-700 outline-none placeholder:text-slate-500 dark:text-slate-200"
                                    placeholder="Nhập chuyên ngành rồi nhấn Enter..."
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* KNOCKOUT CRITERIA */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-sm font-semibold text-slate-800 dark:text-white">
                                    Tiêu chí bắt buộc
                                </h3>

                                <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-500 dark:bg-rose-900/20 dark:text-rose-400">
                                    Knockout
                                </span>
                            </div>

                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                Ứng viên không đáp ứng tiêu chí được đánh dấu sẽ có thể bị loại trực tiếp.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowKnockoutInfo((value) => !value)}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                            aria-label="Thông tin về knockout"
                        >
                            {showKnockoutInfo ? (
                                <ChevronUp className="h-4 w-4" />
                            ) : (
                                <ChevronDown className="h-4 w-4" />
                            )}
                        </button>
                    </div>

                    {showKnockoutInfo && (
                        <div className="mt-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-700 dark:bg-amber-900/10 dark:text-amber-300">
                            <Info className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>
                                Mặc định tiêu chí mới được thêm là <strong>Knockout</strong>.
                                Bấm vào ô ✓ màu đỏ để chuyển thành tiêu chí tham khảo.
                            </span>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-2">
                    <div>
                        <div className="mb-2.5 flex items-center justify-between">
                            <div>
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Ngoại ngữ
                                </h4>

                                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                    VD: IELTS 6.5, Tiếng Nhật N2
                                </p>
                            </div>

                            {languages.length > 0 && (
                                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                    {languages.length} tiêu chí
                                </span>
                            )}
                        </div>

                        {renderRequirementTags(
                            'languages',
                            languages,
                            'Nhập ngoại ngữ rồi nhấn Enter...',
                            loadLanguageOptions
                        )}
                    </div>

                    <div>
                        <div className="mb-2.5 flex items-center justify-between">
                            <div>
                                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Chứng chỉ chuyên môn
                                </h4>

                                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                    VD: PMP, AWS Certified
                                </p>
                            </div>

                            {certifications.length > 0 && (
                                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                    {certifications.length} tiêu chí
                                </span>
                            )}
                        </div>

                        {renderRequirementTags(
                            'required_certifications',
                            certifications,
                            'Nhập chứng chỉ rồi nhấn Enter...',
                            loadCertOptions
                        )}
                    </div>
                </div>
            </section>

            <ScreeningQuestionsEditor
                questions={formData.screening_questions}
                onChange={(screening_questions) => setFormData({ ...formData, screening_questions })}
            />

            {/* FOOTER NOTE */}
            <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/50">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />

                <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    Chỉ đánh dấu <strong>Knockout</strong> với những điều kiện thực sự bắt buộc.
                    Các tiêu chí còn lại nên để hệ thống AI đánh giá theo mức độ phù hợp.
                </p>
            </div>
        </div>
    );
}