'use client';

import { useState, useEffect } from 'react';
import { DollarSign } from 'lucide-react';
import AddressFields from '@/components/pickers/AddressFields';
import { parseCurrency, formatCurrency } from '@/utils/format';

interface Step2Props {
    formData: any;
    setFormData: (data: any) => void;
    isNegotiable: boolean;
    setIsNegotiable: (val: boolean) => void;
}

export default function Step2LocationSalary({
    formData,
    setFormData,
    isNegotiable,
    setIsNegotiable
}: Step2Props) {
    // ---------------------------------------------------------
    // Salary
    // ---------------------------------------------------------
    const [salaryStr, setSalaryStr] = useState({
        min:
            formData.salary?.min_salary != null
                ? formatCurrency(formData.salary.min_salary)
                : '',
        max:
            formData.salary?.max_salary != null
                ? formatCurrency(formData.salary.max_salary)
                : '',
    });

    // Đồng bộ khi formData thay đổi.
    // Không dùng fallback 0 hoặc 10tr / 30tr.
    useEffect(() => {
        setSalaryStr({
            min:
                formData.salary?.min_salary != null
                    ? formatCurrency(formData.salary.min_salary)
                    : '',
            max:
                formData.salary?.max_salary != null
                    ? formatCurrency(formData.salary.max_salary)
                    : '',
        });
    }, [
        formData.salary?.min_salary,
        formData.salary?.max_salary
    ]);

    const handleManualSalaryChange = (
        type: 'min' | 'max',
        value: string
    ) => {
        const numVal = parseCurrency(value);

        setSalaryStr(prev => ({
            ...prev,
            [type]: value ? formatCurrency(numVal) : '',
        }));

        setFormData({
            ...formData,
            salary: {
                ...formData.salary,
                [`${type}_salary`]: value ? numVal : null,
            },
        });
    };

    // ---------------------------------------------------------
    // Render
    // ---------------------------------------------------------
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-right-4">

            {/* WORK LOCATION */}
            <section className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-700 pb-4">
                    <div className="flex items-center gap-3">

                        <div>
                            <h2 className="text-xl font-semibold text-slate-800 dark:text-white">
                                Khu vực làm việc
                            </h2>

                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                Đồng bộ với cơ sở dữ liệu hành chính.
                            </p>
                        </div>
                    </div>
                </div>

                <AddressFields value={formData.location} onChange={patch => setFormData({ ...formData, location: { ...formData.location, ...patch } })} />
            </section>

            {/* SALARY */}
            <section className="space-y-5 pt-5 border-t border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-700 pb-4">

                    <div>
                        <h2 className="text-xl font-semibold text-slate-800 dark:text-white">
                            Lương & chế độ
                        </h2>

                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            Ngân sách dự kiến và thời gian làm việc.
                        </p>
                    </div>
                </div>

                {/* Salary mode */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <label className="font-semibold text-slate-800 dark:text-white">
                            Mức lương dự kiến
                        </label>

                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            Có thể nhập khoảng lương hoặc chọn thỏa thuận.
                        </p>
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer bg-white dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                        <input
                            type="checkbox"
                            className="w-4 h-4 accent-amber-500 rounded"
                            checked={isNegotiable}
                            onChange={e =>
                                setIsNegotiable(e.target.checked)
                            }
                        />

                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                            Lương thỏa thuận
                        </span>
                    </label>
                </div>

                {!isNegotiable ? (
                    <div className="space-y-5">

                        {/* Currency */}
                        <div className="max-w-40">
                            <label
                                htmlFor="salary-currency"
                                className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2"
                            >
                                Tiền tệ
                            </label>

                            <select
                                id="salary-currency"
                                className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none dark:text-white shadow-sm focus:border-amber-500 cursor-pointer"
                                value={formData.salary.currency}
                                onChange={e =>
                                    setFormData({
                                        ...formData,
                                        salary: {
                                            ...formData.salary,
                                            currency: e.target.value,
                                        },
                                    })
                                }
                            >
                                <option value="VND">VND</option>
                                <option value="USD">USD</option>
                            </select>
                        </div>

                        {/* Salary range */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                                <label
                                    htmlFor="salary-min"
                                    className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2"
                                >
                                    Tối thiểu
                                </label>

                                <div className="relative">
                                    <input
                                        id="salary-min"
                                        type="text"
                                        placeholder="Nhập mức lương tối thiểu"
                                        value={salaryStr.min}
                                        onChange={e =>
                                            handleManualSalaryChange(
                                                'min',
                                                e.target.value
                                            )
                                        }
                                        className="w-full p-3 pr-16 font-semibold text-lg text-primary-700 dark:text-primary-400 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900 shadow-sm transition-colors"
                                    />

                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 font-semibold">
                                        {formData.salary.currency}
                                    </span>
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="salary-max"
                                    className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2"
                                >
                                    Tối đa
                                </label>

                                <div className="relative">
                                    <input
                                        id="salary-max"
                                        type="text"
                                        placeholder="Nhập mức lương tối đa"
                                        value={salaryStr.max}
                                        onChange={e =>
                                            handleManualSalaryChange(
                                                'max',
                                                e.target.value
                                            )
                                        }
                                        className="w-full p-3 pr-16 font-semibold text-lg text-emerald-700 dark:text-emerald-400 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:focus:ring-emerald-900 shadow-sm transition-colors"
                                    />

                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 font-semibold">
                                        {formData.salary.currency}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="py-4 px-6 bg-slate-50 dark:bg-slate-800 border border-dashed border-slate-300 dark:border-slate-600 rounded-2xl flex items-center gap-4">
                        <div className="w-10 h-10 shrink-0 bg-amber-50 dark:bg-amber-900/20 text-amber-500 dark:text-amber-400 rounded-full flex items-center justify-center">
                            <DollarSign className="w-5 h-5" />
                        </div>

                        <div className="flex flex-col">
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                Mức lương thỏa thuận
                            </span>

                            <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                Sẽ được trao đổi trực tiếp khi phỏng vấn ứng viên
                            </span>
                        </div>
                    </div>
                )}

                {/* Working conditions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-5 border-t border-slate-200 dark:border-slate-700">
                    <div>
                        <label
                            htmlFor="working-hours"
                            className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300"
                        >
                            Thời gian làm việc
                        </label>

                        <input
                            id="working-hours"
                            type="text"
                            className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none dark:text-white shadow-sm focus:border-amber-500 transition-colors"
                            value={formData.working_hours}
                            onChange={e =>
                                setFormData({
                                    ...formData,
                                    working_hours: e.target.value,
                                })
                            }
                            placeholder="VD: 08:00 - 17:30, Thứ 2 - Thứ 6"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="probation-period"
                            className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300"
                        >
                            Thời gian thử việc
                        </label>

                        <input
                            id="probation-period"
                            type="text"
                            className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none dark:text-white shadow-sm focus:border-amber-500 transition-colors"
                            value={formData.probation_period}
                            onChange={e =>
                                setFormData({
                                    ...formData,
                                    probation_period: e.target.value,
                                })
                            }
                            placeholder="VD: 2 tháng, 100% lương"
                        />
                    </div>
                </div>
            </section>
        </div>
    );
}