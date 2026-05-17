import path from 'path';
import fs from 'fs';

export class BackupManager {
  private dbPath: string;
  private imagesDir: string;

  constructor(userDataPath: string) {
    this.dbPath = path.join(userDataPath, 'data', 'strain-manager.db');
    this.imagesDir = path.join(userDataPath, 'data', 'images');
  }

  createBackup(targetDir: string): { success: boolean; filePath?: string; error?: string } {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupDir = path.join(targetDir, `strain-manager-backup-${timestamp}`);
      fs.mkdirSync(backupDir, { recursive: true });

      fs.copyFileSync(this.dbPath, path.join(backupDir, 'strain-manager.db'));

      const backupImagesDir = path.join(backupDir, 'images');
      fs.mkdirSync(backupImagesDir, { recursive: true });
      if (fs.existsSync(this.imagesDir)) {
        const files = fs.readdirSync(this.imagesDir);
        for (const file of files) {
          fs.copyFileSync(path.join(this.imagesDir, file), path.join(backupImagesDir, file));
        }
      }

      return { success: true, filePath: backupDir };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }

  exportData(filePath: string, format: 'json' | 'excel'): { success: boolean; error?: string } {
    try {
      if (format === 'json') {
        // For JSON export, we'll let the frontend handle the data structure
        return { success: true };
      }
      // Excel export will also be handled by frontend with IPC for file dialog
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }
}
