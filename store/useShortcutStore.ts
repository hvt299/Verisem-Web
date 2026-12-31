import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface ShortcutState {
    /** One-key shortcuts can be switched off (WCAG 2.1.4). Ctrl+K always works. */
    singleKeys: boolean;
    setSingleKeys: (on: boolean) => void;
    panel: 'search' | 'help' | null;
    openPanel: (panel: 'search' | 'help' | null) => void;
}

export const useShortcutStore = create<ShortcutState>()(persist(
    set => ({
        singleKeys: true,
        setSingleKeys: singleKeys => set({ singleKeys }),
        panel: null,
        openPanel: panel => set({ panel }),
    }),
    { name: 'verisem_shortcuts', storage: createJSONStorage(() => localStorage), partialize: state => ({ singleKeys: state.singleKeys }) },
));
