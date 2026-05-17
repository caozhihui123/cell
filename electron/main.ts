import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron';
import path from 'path';
import { DatabaseManager } from './database';
import { ImageManager } from './image-manager';
import { BackupManager } from './backup';

let mainWindow: BrowserWindow | null = null;
let dbManager: DatabaseManager;
let imageManager: ImageManager;
let backupManager: BackupManager;

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    title: 'Strain Manager',
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    show: false
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
};

app.whenReady().then(() => {
  const userDataPath = app.getPath('userData');
  dbManager = new DatabaseManager(userDataPath);
  imageManager = new ImageManager(userDataPath);
  backupManager = new BackupManager(userDataPath);

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// IPC Handlers
ipcMain.handle('get-projects', (_, status?: string) => {
  return dbManager.getProjects(status);
});

ipcMain.handle('get-project', (_, id: string) => {
  return dbManager.getProject(id);
});

ipcMain.handle('create-project', (_, data: { name: string; originalFilePath?: string }) => {
  return dbManager.createProject(data);
});

ipcMain.handle('update-project-stage', (_, id: string, stage: number) => {
  return dbManager.updateProjectStage(id, stage);
});

ipcMain.handle('update-project-status', (_, id: string, status: string) => {
  return dbManager.updateProjectStatus(id, status);
});

ipcMain.handle('update-stage-data', (_, projectId: string, stage: number, data: any) => {
  return dbManager.updateStageData(projectId, stage, data);
});

ipcMain.handle('delete-project', (_, id: string) => {
  return dbManager.deleteProject(id);
});

ipcMain.handle('save-image', async (_, buffer: ArrayBuffer, fileName: string) => {
  return imageManager.saveImage(Buffer.from(buffer), fileName);
});

ipcMain.handle('delete-image', (_, imagePath: string) => {
  return imageManager.deleteImage(imagePath);
});

ipcMain.handle('get-image-path', (_, relativePath: string) => {
  return imageManager.getFullPath(relativePath);
});

ipcMain.handle('read-image', (_, relativePath: string) => {
  return imageManager.readImageAsDataURL(relativePath);
});

ipcMain.handle('get-storage-boxes', () => {
  return dbManager.getStorageBoxes();
});

ipcMain.handle('create-storage-box', (_, data: { name: string; type: 'ecoli' | 'aspergillus' | 'other' }) => {
  return dbManager.createStorageBox(data);
});

ipcMain.handle('delete-storage-box', (_, id: string) => {
  return dbManager.deleteStorageBox(id);
});

ipcMain.handle('assign-to-well', (_, boxId: string, wellId: string, projectId: string) => {
  return dbManager.assignToWell(boxId, wellId, projectId);
});

ipcMain.handle('remove-from-well', (_, boxId: string, wellId: string) => {
  return dbManager.removeFromWell(boxId, wellId);
});

ipcMain.handle('get-staging-items', () => {
  return dbManager.getStagingItems();
});

ipcMain.handle('add-to-staging', (_, projectId: string) => {
  return dbManager.addToStaging(projectId);
});

ipcMain.handle('remove-from-staging', (_, projectId: string) => {
  return dbManager.removeFromStaging(projectId);
});

ipcMain.handle('get-preferences', () => {
  return dbManager.getPreferences();
});

ipcMain.handle('update-preference', (_, key: string, value: string) => {
  return dbManager.updatePreference(key, value);
});

ipcMain.handle('search-projects', (_, query: string) => {
  return dbManager.searchProjects(query);
});

ipcMain.handle('export-data', async (_, format: 'json' | 'excel') => {
  const result = await dialog.showSaveDialog(mainWindow!, {
    defaultPath: `strain-manager-backup-${new Date().toISOString().split('T')[0]}.${format === 'json' ? 'json' : 'xlsx'}`,
    filters: format === 'json'
      ? [{ name: 'JSON', extensions: ['json'] }]
      : [{ name: 'Excel', extensions: ['xlsx'] }]
  });
  if (result.canceled || !result.filePath) return { success: false };
  return backupManager.exportData(result.filePath, format);
});

ipcMain.handle('backup-database', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openDirectory']
  });
  if (result.canceled || result.filePaths.length === 0) return { success: false };
  return backupManager.createBackup(result.filePaths[0]);
});

ipcMain.handle('open-directory', (_, dirPath: string) => {
  shell.openPath(dirPath);
});

ipcMain.handle('get-app-data-path', () => {
  return app.getPath('userData');
});
