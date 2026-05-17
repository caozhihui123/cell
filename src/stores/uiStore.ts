import { create } from 'zustand';
import { PageType } from '@/App';

interface UIState {
  navigateTo: PageType | null;
  openProjectId: string | null;
  highlightStorage: { boxId: string; wellId: string } | null;
  requestNavigate: (page: PageType, options?: { projectId?: string; highlightStorage?: { boxId: string; wellId: string } }) => void;
  clearNavigate: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  navigateTo: null,
  openProjectId: null,
  highlightStorage: null,

  requestNavigate: (page, options = {}) => set({
    navigateTo: page,
    openProjectId: options.projectId || null,
    highlightStorage: options.highlightStorage || null
  }),

  clearNavigate: () => set({
    navigateTo: null,
    openProjectId: null,
    highlightStorage: null
  })
}));
