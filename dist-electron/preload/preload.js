"use strict";
const electron = require("electron");
const electronAPI = {
  getProjects: (status) => electron.ipcRenderer.invoke("get-projects", status),
  getProject: (id) => electron.ipcRenderer.invoke("get-project", id),
  createProject: (data) => electron.ipcRenderer.invoke("create-project", data),
  updateProjectStage: (id, stage) => electron.ipcRenderer.invoke("update-project-stage", id, stage),
  updateProjectStatus: (id, status) => electron.ipcRenderer.invoke("update-project-status", id, status),
  updateStageData: (projectId, stage, data) => electron.ipcRenderer.invoke("update-stage-data", projectId, stage, data),
  deleteProject: (id) => electron.ipcRenderer.invoke("delete-project", id),
  saveImage: (buffer, fileName) => electron.ipcRenderer.invoke("save-image", buffer, fileName),
  deleteImage: (imagePath) => electron.ipcRenderer.invoke("delete-image", imagePath),
  getImagePath: (relativePath) => electron.ipcRenderer.invoke("get-image-path", relativePath),
  readImage: (relativePath) => electron.ipcRenderer.invoke("read-image", relativePath),
  getStorageBoxes: () => electron.ipcRenderer.invoke("get-storage-boxes"),
  createStorageBox: (data) => electron.ipcRenderer.invoke("create-storage-box", data),
  deleteStorageBox: (id) => electron.ipcRenderer.invoke("delete-storage-box", id),
  assignToWell: (boxId, wellId, projectId) => electron.ipcRenderer.invoke("assign-to-well", boxId, wellId, projectId),
  removeFromWell: (boxId, wellId) => electron.ipcRenderer.invoke("remove-from-well", boxId, wellId),
  getStagingItems: () => electron.ipcRenderer.invoke("get-staging-items"),
  addToStaging: (projectId) => electron.ipcRenderer.invoke("add-to-staging", projectId),
  removeFromStaging: (projectId) => electron.ipcRenderer.invoke("remove-from-staging", projectId),
  getPreferences: () => electron.ipcRenderer.invoke("get-preferences"),
  updatePreference: (key, value) => electron.ipcRenderer.invoke("update-preference", key, value),
  searchProjects: (query) => electron.ipcRenderer.invoke("search-projects", query),
  exportData: (format) => electron.ipcRenderer.invoke("export-data", format),
  backupDatabase: () => electron.ipcRenderer.invoke("backup-database"),
  openDirectory: (dirPath) => electron.ipcRenderer.invoke("open-directory", dirPath),
  getAppDataPath: () => electron.ipcRenderer.invoke("get-app-data-path")
};
electron.contextBridge.exposeInMainWorld("electronAPI", electronAPI);
//# sourceMappingURL=preload.js.map
