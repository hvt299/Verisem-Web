'use client';

import { Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import IndustryPicker from '@/components/pickers/IndustryPicker';
import { companyService } from '@/features/company/company.service';
import { COMPANY_SIZES } from '@/constants/company.constants';

export default function CompanyBasicInfo({ company, setCompany }: { company: any, setCompany: any }) {
    const handleLookupTax = async () => {
        if (!company.tax_code?.trim()) return toast.error("Vui lòng nhập mã số thuế");
        try {
            const res = await companyService.lookupTax(company.tax_code);
            let newLocation = { ...company.location, street_address: res.address || company.location?.street_address };

            if (res.structured_location) {
                newLocation = { ...company.location, ...res.structured_location, country: 'Việt Nam' };
            }

            setCompany((prev: any) => ({
                ...prev,
                name: res.company_name || prev.name,
                location: newLocation
            }));

            toast.success("Đã tìm thấy và tự động điền địa chỉ");
        } catch (e) {
            toast.error("Không tìm thấy dữ liệu từ Mã số thuế này");
        }
    };

    return (
        <>
            <div>
                <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Mã số thuế (MST) <span className="text-red-500 dark:text-red-400">*</span></label>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={company.tax_code || ''}
                        onChange={e => setCompany({ ...company, tax_code: e.target.value })}
                        className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 outline-none focus:border-primary-500 transition-colors"
                        placeholder="VD: 0312345678"
                    />
                    <button type="button" onClick={handleLookupTax} className="px-5 py-2 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-semibold rounded-xl text-sm hover:bg-primary-200 dark:hover:bg-primary-900/50 whitespace-nowrap transition-colors">Tra cứu</button>
                </div>
            </div>

            <div>
                <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Tên công ty</label>
                <input
                    type="text"
                    value={company.name || ''}
                    onChange={e => setCompany({ ...company, name: e.target.value })}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 outline-none focus:border-primary-500 transition-colors"
                    placeholder="Ví dụ: Công ty TNHH Công nghệ ABC"
                />
            </div>

            <div className="md:col-span-2">
                <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Ngành nghề (Tối đa 3)</label>
                <IndustryPicker multiple max={3} placeholder="Chọn lĩnh vực hoạt động" value={company.industries || []} onChange={industries => setCompany((prev: any) => ({ ...prev, industries }))} />
            </div>

            <div>
                <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Quy mô nhân sự</label>
                <select value={company.size || ''} onChange={e => setCompany({ ...company, size: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 outline-none focus:border-primary-500 cursor-pointer transition-colors">
                    <option value="">Chọn quy mô</option>
                    {COMPANY_SIZES.map(s => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Website (Tùy chọn)</label>
                <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 w-5 h-5" />
                    <input type="url" value={company.website || ''} onChange={e => setCompany({ ...company, website: e.target.value })} className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 outline-none focus:border-primary-500 transition-colors" placeholder="https://company.com" />
                </div>
            </div>
        </>
    );
}