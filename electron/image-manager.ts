import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

export class ImageManager {
  private imagesDir: string;

  constructor(userDataPath: string) {
    this.imagesDir = path.join(userDataPath, 'data', 'images');
    if (!fs.existsSync(this.imagesDir)) {
      fs.mkdirSync(this.imagesDir, { recursive: true });
    }
  }

  saveImage(buffer: Buffer, originalName: string): string {
    const ext = path.extname(originalName) || '.png';
    const hash = crypto.randomBytes(8).toString('hex');
    const fileName = `${Date.now()}_${hash}${ext}`;
    const filePath = path.join(this.imagesDir, fileName);
    fs.writeFileSync(filePath, buffer);
    return fileName;
  }

  deleteImage(relativePath: string): void {
    const fullPath = path.join(this.imagesDir, path.basename(relativePath));
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }

  getFullPath(relativePath: string): string {
    return path.join(this.imagesDir, path.basename(relativePath));
  }

  readImageAsDataURL(relativePath: string): string | null {
    const fullPath = path.join(this.imagesDir, path.basename(relativePath));
    if (!fs.existsSync(fullPath)) return null;
    const buffer = fs.readFileSync(fullPath);
    const ext = path.extname(relativePath).toLowerCase();
    let mime = 'image/png';
    if (ext === '.jpg' || ext === '.jpeg') mime = 'image/jpeg';
    else if (ext === '.gif') mime = 'image/gif';
    else if (ext === '.webp') mime = 'image/webp';
    else if (ext === '.bmp') mime = 'image/bmp';
    return `data:${mime};base64,${buffer.toString('base64')}`;
  }
}
