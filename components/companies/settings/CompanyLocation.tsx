'use client';

import AddressFields from '@/components/pickers/AddressFields';

export default function CompanyLocation({ company, setCompany }: { company: any, setCompany: any }) {
    return (
        <div className="md:col-span-2 border-t border-border pt-6">
            <AddressFields
                idPrefix="company"
                title={<h3 className="text-sm font-semibold text-text">Trụ sở kinh doanh</h3>}
                value={company?.location} streetPlaceholder="Tự điền khi tra cứu mã số thuế, hoặc nhập số nhà, tên đường"
                onChange={patch => setCompany((prev: any) => ({ ...prev, location: { ...prev.location, ...patch } }))}
            />
        </div>
    );
}
