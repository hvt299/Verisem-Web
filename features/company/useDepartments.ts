import { useCallback, useEffect, useState } from 'react';
import { companyService, Department } from './company.service';

/** Danh sách phòng ban của công ty (mọi HR đọc được; chỉ Owner sửa). */
export function useDepartments(enabled: boolean = true) {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [isLoading, setIsLoading] = useState(enabled);
    const [hasError, setHasError] = useState(false);

    const refetch = useCallback(async () => {
        try {
            setDepartments(await companyService.getDepartments());
            setHasError(false);
        } catch {
            setDepartments([]);
            setHasError(true);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (enabled) refetch();
    }, [enabled, refetch]);

    const nameOf = (id?: string | null) => (id ? departments.find(d => d.id === id)?.name : undefined);

    return { departments, isLoading, hasError, refetch, nameOf };
}
