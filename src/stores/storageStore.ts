import { create } from 'zustand';
import { StorageBox, StagingItem } from '@/types';

interface StorageState {
  boxes: StorageBox[];
  stagingItems: StagingItem[];
  selectedBoxId: string | null;
  loading: boolean;
  fetchBoxes: () => Promise<void>;
  fetchStaging: () => Promise<void>;
  createBox: (data: { name: string; type: 'ecoli' | 'aspergillus' | 'other' }) => Promise<void>;
  deleteBox: (id: string) => Promise<void>;
  assignToWell: (boxId: string, wellId: string, projectId: string) => Promise<void>;
  removeFromWell: (boxId: string, wellId: string) => Promise<void>;
  addToStaging: (projectId: string) => Promise<void>;
  removeFromStaging: (projectId: string) => Promise<void>;
  setSelectedBox: (id: string | null) => void;
}

export const useStorageStore = create<StorageState>((set, get) => ({
  boxes: [],
  stagingItems: [],
  selectedBoxId: null,
  loading: false,

  fetchBoxes: async () => {
    set({ loading: true });
    const data = await window.electronAPI.getStorageBoxes();
    set({ boxes: data, loading: false });
    if (data.length > 0 && !get().selectedBoxId) {
      set({ selectedBoxId: data[0].id });
    }
  },

  fetchStaging: async () => {
    const data = await window.electronAPI.getStagingItems();
    set({ stagingItems: data });
  },

  createBox: async (data) => {
    await window.electronAPI.createStorageBox(data);
    await get().fetchBoxes();
  },

  deleteBox: async (id) => {
    await window.electronAPI.deleteStorageBox(id);
    if (get().selectedBoxId === id) set({ selectedBoxId: null });
    await get().fetchBoxes();
  },

  assignToWell: async (boxId, wellId, projectId) => {
    await window.electronAPI.assignToWell(boxId, wellId, projectId);
    await Promise.all([get().fetchBoxes(), get().fetchStaging()]);
  },

  removeFromWell: async (boxId, wellId) => {
    await window.electronAPI.removeFromWell(boxId, wellId);
    await Promise.all([get().fetchBoxes(), get().fetchStaging()]);
  },

  addToStaging: async (projectId) => {
    await window.electronAPI.addToStaging(projectId);
    await get().fetchStaging();
  },

  removeFromStaging: async (projectId) => {
    await window.electronAPI.removeFromStaging(projectId);
    await get().fetchStaging();
  },

  setSelectedBox: (id) => set({ selectedBoxId: id })
}));
