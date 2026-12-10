import { useCallback, useEffect, useState } from 'react';
import { companyService, Department } from './company.service';

/** Danh sách phòng ban của công ty (mọi HR đọc được; chỉ Owner sửa). */
export function useDepartments(enabled: boolean = true) {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [isLoading, setIsLoading] = useState(enabled);

    const refetch = useCallback(async () => {
        try {
            setDepartments(await companyService.getDepartments());
        } catch {
            setDepartments([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (enabled) refetch();
    }, [enabled, refetch]);

    const nameOf = (id?: string | null) => (id ? departments.find(d => d.id === id)?.name : undefined);

    return { departments, isLoading, refetch, nameOf };
}
