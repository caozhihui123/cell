import { contextBridge, ipcRenderer } from 'electron';

export interface ElectronAPI {
  getProjects: (status?: string) => Promise<any[]>;
  getProject: (id: string) => Promise<any>;
  createProject: (data: { name: string; originalFilePath?: string }) => Promise<any>;
  updateProjectStage: (id: string, stage: number) => Promise<void>;
  updateProjectStatus: (id: string, status: string) => Promise<void>;
  updateStageData: (projectId: string, stage: number, data: any) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  saveImage: (buffer: ArrayBuffer, fileName: string) => Promise<string>;
  deleteImage: (imagePath: string) => Promise<void>;
  getImagePath: (relativePath: string) => Promise<string>;
  readImage: (relativePath: string) => Promise<string | null>;
  getStorageBoxes: () => Promise<any[]>;
  createStorageBox: (data: { name: string; type: 'ecoli' | 'aspergillus' | 'other' }) => Promise<any>;
  deleteStorageBox: (id: string) => Promise<void>;
  assignToWell: (boxId: string, wellId: string, projectId: string) => Promise<void>;
  removeFromWell: (boxId: string, wellId: string) => Promise<void>;
  getStagingItems: () => Promise<any[]>;
  addToStaging: (projectId: string) => Promise<void>;
  removeFromStaging: (projectId: string) => Promise<void>;
  getPreferences: () => Promise<Record<string, string>>;
  updatePreference: (key: string, value: string) => Promise<void>;
  searchProjects: (query: string) => Promise<any>;
  exportData: (format: 'json' | 'excel') => Promise<{ success: boolean; filePath?: string }>;
  backupDatabase: () => Promise<{ success: boolean; filePath?: string }>;
  openDirectory: (dirPath: string) => Promise<void>;
  getAppDataPath: () => Promise<string>;
}

const electronAPI: ElectronAPI = {
  getProjects: (status?: string) => ipcRenderer.invoke('get-projects', status),
  getProject: (id: string) => ipcRenderer.invoke('get-project', id),
  createProject: (data) => ipcRenderer.invoke('create-project', data),
  updateProjectStage: (id, stage) => ipcRenderer.invoke('update-project-stage', id, stage),
  updateProjectStatus: (id, status) => ipcRenderer.invoke('update-project-status', id, status),
  updateStageData: (projectId, stage, data) => ipcRenderer.invoke('update-stage-data', projectId, stage, data),
  deleteProject: (id) => ipcRenderer.invoke('delete-project', id),
  saveImage: (buffer, fileName) => ipcRenderer.invoke('save-image', buffer, fileName),
  deleteImage: (imagePath) => ipcRenderer.invoke('delete-image', imagePath),
  getImagePath: (relativePath) => ipcRenderer.invoke('get-image-path', relativePath),
  readImage: (relativePath) => ipcRenderer.invoke('read-image', relativePath),
  getStorageBoxes: () => ipcRenderer.invoke('get-storage-boxes'),
  createStorageBox: (data) => ipcRenderer.invoke('create-storage-box', data),
  deleteStorageBox: (id) => ipcRenderer.invoke('delete-storage-box', id),
  assignToWell: (boxId, wellId, projectId) => ipcRenderer.invoke('assign-to-well', boxId, wellId, projectId),
  removeFromWell: (boxId, wellId) => ipcRenderer.invoke('remove-from-well', boxId, wellId),
  getStagingItems: () => ipcRenderer.invoke('get-staging-items'),
  addToStaging: (projectId) => ipcRenderer.invoke('add-to-staging', projectId),
  removeFromStaging: (projectId) => ipcRenderer.invoke('remove-from-staging', projectId),
  getPreferences: () => ipcRenderer.invoke('get-preferences'),
  updatePreference: (key, value) => ipcRenderer.invoke('update-preference', key, value),
  searchProjects: (query) => ipcRenderer.invoke('search-projects', query),
  exportData: (format) => ipcRenderer.invoke('export-data', format),
  backupDatabase: () => ipcRenderer.invoke('backup-database'),
  openDirectory: (dirPath) => ipcRenderer.invoke('open-directory', dirPath),
  getAppDataPath: () => ipcRenderer.invoke('get-app-data-path')
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
