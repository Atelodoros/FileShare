import fs from 'node:fs';
import path from 'node:path';

const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm', '.ogg', '.mov', '.mkv', '.avi']);
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']);

export default async function fileRoutes(fastify, options) {
  const { uploadDir } = options;

  fastify.get('/files', async (request, reply) => {
    const entries = await fs.promises.readdir(uploadDir, { withFileTypes: true });
    const files = [];

    for (const entry of entries) {
      if (!entry.isFile()) continue;

      const fullPath = path.join(uploadDir, entry.name);
      const stats = await fs.promises.stat(fullPath).catch(() => null);
      if (!stats) continue;

      const ext = path.extname(entry.name).toLowerCase();

      files.push({
        name: entry.name,
        size: stats.size,
        createdAt: stats.birthtimeMs || stats.mtimeMs,
        updatedAt: stats.mtimeMs,
        isVideo: VIDEO_EXTENSIONS.has(ext),
        isImage: IMAGE_EXTENSIONS.has(ext)
      });
    }

    return reply.send(files);
  });
}