/** Lower case without accents: "Đà Nẵng" → "da nang". For search boxes: people type without accents. */
export const fold = (text?: string | null): string =>
    (text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/** Every word of the query is somewhere in the text. */
export const matches = (text: string | null | undefined, query: string): boolean => {
    const where = fold(text);
    return fold(query).split(/\s+/).every(word => where.includes(word));
};
