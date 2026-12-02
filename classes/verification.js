import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export default class Verification {
  constructor(baseDir) {
    this.baseDir = path.resolve(baseDir);
  }

  sanitizeFilename(rawName) {
    const safeFilename = path.basename(rawName || '');

    if (
      !safeFilename ||
      safeFilename === '.' ||
      safeFilename === '..' ||
      safeFilename.includes('\0')
    ) {
      return null;
    }

    return safeFilename;
  }

  resolveSafePath(filename) {
    const targetPath = path.resolve(this.baseDir, filename);

    if (!targetPath.startsWith(this.baseDir + path.sep)) {
      return null;
    }

    return targetPath;
  }

  async fileExists(filePath) {
    try {
      await fs.promises.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  async resolveUniqueDestination(filename) {
    let candidate = filename;
    let destination = this.resolveSafePath(candidate);

    if (!destination) {
      return null;
    }

    while (await this.fileExists(destination)) {
      const parsed = path.parse(filename);
      const suffix = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      candidate = `${parsed.name}-${suffix}${parsed.ext}`;
      destination = this.resolveSafePath(candidate);

      if (!destination) {
        return null;
      }
    }

    return { filename: candidate, destination };
  }
}