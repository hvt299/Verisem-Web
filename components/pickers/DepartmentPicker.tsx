'use client';

import type { Department } from '@/features/company/company.service';
import OptionPicker from './OptionPicker';

const NONE = 'Chưa xếp phòng';

/**
 * Department of a member or a job, or a filter on it when `all` names the "everything" line.
 * The filter gives "none" for people and jobs without a department.
 */
export default function DepartmentPicker({ id, label = 'Phòng ban', all, departments, value, onChange, disabled, className }: {
    id?: string; label?: string; all?: string; departments: Department[]; value: string; onChange: (value: string) => void; disabled?: boolean; className?: string;
}) {
    const options = departments.map(d => ({ value: d.id, label: d.name }));
    return (
        <OptionPicker
            id={id} label={label} placeholder={all || NONE} searchPlaceholder="Tìm phòng ban" disabled={disabled} className={className}
            groups={[{ options: all ? [...options, { value: 'none', label: NONE }] : options }]}
            value={value ? [value] : []} onChange={([next]) => onChange(next || '')}
        />
    );
}
