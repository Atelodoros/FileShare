import fs from 'node:fs';
import path from 'node:path';

const MIME_TYPES = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ogg': 'video/ogg',
  '.mov': 'video/quicktime',
  '.mkv': 'video/x-matroska',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif'
};

export default async function downloadRoutes(fastify, options) {
  const { verification } = options;

  fastify.get('/download/:filename', async (request, reply) => {
    const safeFilename = verification.sanitizeFilename(request.params.filename);
    if (!safeFilename) {
      return reply.code(400).send({ error: 'Nome de arquivo inválido.' });
    }

    const filePath = verification.resolveSafePath(safeFilename);
    if (!filePath) {
      return reply.code(400).send({ error: 'Caminho não permitido.' });
    }

    let stats;
    try {
      stats = await fs.promises.stat(filePath);
    } catch {
      return reply.code(404).send({ error: 'Arquivo não encontrado.' });
    }

    if (!stats.isFile()) {
      return reply.code(400).send({ error: 'O caminho não é um arquivo.' });
    }

    const isInline = request.query.inline === '1';
    const ext = path.extname(safeFilename).toLowerCase();
    const contentType = isInline && MIME_TYPES[ext] ? MIME_TYPES[ext] : 'application/octet-stream';
    const encodedFilename = encodeURIComponent(safeFilename);

    if (!isInline) {
      reply.header(
        'Content-Disposition',
        `attachment; filename="${safeFilename.replace(/"/g, '_')}"; filename*=UTF-8''${encodedFilename}`
      );
    }

    const range = request.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stats.size - 1;

      if (Number.isNaN(start) || start >= stats.size || end >= stats.size || start > end) {
        reply.header('Content-Range', `bytes */${stats.size}`);
        return reply.code(416).send();
      }

      const chunkSize = end - start + 1;
      reply.code(206);
      reply.header('Content-Range', `bytes ${start}-${end}/${stats.size}`);
      reply.header('Accept-Ranges', 'bytes');
      reply.header('Content-Length', chunkSize);
      reply.type(contentType);

      return reply.send(fs.createReadStream(filePath, { start, end, highWaterMark: 262144 }));
    }

    reply.header('Accept-Ranges', 'bytes');
    reply.header('Content-Length', stats.size);
    reply.type(contentType);

    return reply.send(fs.createReadStream(filePath, { highWaterMark: 262144 }));
  });
}