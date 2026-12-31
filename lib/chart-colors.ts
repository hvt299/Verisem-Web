/** The API sends stock Tailwind hex colours with its chart rows. This maps them onto the Verisem scales. */
const API_TO_TOKEN: Record<string, string> = {
    '#3b82f6': '#3f6ce0', '#2563eb': '#2457d6', '#0ea5e9': '#3b7ba6', '#06b6d4': '#6ea2c6',
    '#8b5cf6': '#9bb6f4', '#ec4899': '#dca23a', '#f59e0b': '#c58820', '#10b981': '#2f9169',
    '#ef4444': '#cb4840', '#f43f5e': '#cb4840', '#94a3b8': '#98a3b8', '#64748b': '#66728b',
    '#475569': '#55617a', '#cbd5e1': '#c5ccd8',
};

export const chartColor = (hex?: string, fallback = '#3f6ce0') => (hex ? API_TO_TOKEN[hex.toLowerCase()] ?? hex : fallback);
