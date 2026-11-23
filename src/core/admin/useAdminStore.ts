import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AdminStore {
  isAdminMode: boolean;
  adminCode: string;
  isInspectorOpen: boolean;
  inspectedProblem: any | null;
  toggleAdminMode: () => void;
  setAdminMode: (enabled: boolean) => void;
  verifyAndUnlock: (code: string) => boolean;
  openInspector: (problem: any) => void;
  closeInspector: () => void;
}

export const useAdminStore = create<AdminStore>()(
  persist(
    (set, get) => ({
      isAdminMode: false,
      adminCode: 'ADMIN2026',
      isInspectorOpen: false,
      inspectedProblem: null,

      toggleAdminMode: () => set((state) => ({ isAdminMode: !state.isAdminMode })),
      
      setAdminMode: (enabled) => set({ isAdminMode: enabled }),

      verifyAndUnlock: (inputCode: string) => {
        const clean = inputCode.trim().toUpperCase();
        if (clean === 'ADMIN' || clean === 'ADMIN2026' || clean === 'PENSEI_DEV' || clean === 'PENSEI_ADMIN') {
          set({ isAdminMode: true });
          return true;
        }
        return false;
      },

      openInspector: (problem) => set({ isInspectorOpen: true, inspectedProblem: problem }),
      
      closeInspector: () => set({ isInspectorOpen: false, inspectedProblem: null })
    }),
    {
      name: 'pensei_math_admin_state'
    }
  )
);
