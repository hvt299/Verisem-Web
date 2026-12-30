import apiClient from './api-client';

const PAGE = 100;

/** Loads every page of a list that takes `skip` and `limit` and answers with a plain array.
 *  A row that moved between two pages while they were loading is kept once. */
export async function fetchAll<T extends { id: string }>(url: string): Promise<T[]> {
    const byId = new Map<string, T>();
    for (let skip = 0; ; skip += PAGE) {
        const { data } = await apiClient.get<T[]>(url, { params: { skip, limit: PAGE } });
        data.forEach(row => byId.set(row.id, row));
        if (data.length < PAGE) return [...byId.values()];
    }
}
