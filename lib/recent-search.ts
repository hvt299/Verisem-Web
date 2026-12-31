/** The last things opened from the quick search, kept in this browser and removed on sign-out. */
export interface RecentItem {
    id: string;
    kind: string;
    title: string;
    subtitle?: string;
    href: string;
}

export const RECENT_KEY = 'verisem_recent_search';
const LIMIT = 5;

export const readRecent = (userId?: string): RecentItem[] => {
    try {
        const saved = JSON.parse(localStorage.getItem(RECENT_KEY) || 'null');
        return saved && saved.user === userId && Array.isArray(saved.items) ? saved.items.slice(0, LIMIT) : [];
    } catch {
        return [];
    }
};

export const rememberRecent = (userId: string | undefined, item: RecentItem) => {
    try {
        const items = [item, ...readRecent(userId).filter(old => old.id !== item.id)].slice(0, LIMIT);
        localStorage.setItem(RECENT_KEY, JSON.stringify({ user: userId, items }));
    } catch {
        // storage is full or blocked: the search works without it
    }
};
