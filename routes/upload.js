import fs from 'node:fs';
import { pipeline } from 'node:stream/promises';

export default async function uploadRoutes(fastify, options) {
  const { verification } = options;

  fastify.post('/upload', async (request, reply) => {
    const data = await request.file();

    if (!data) {
      return reply.code(400).send({ error: 'Nenhum arquivo enviado.' });
    }

    const safeFilename = verification.sanitizeFilename(data.filename);
    if (!safeFilename) {
      data.file.resume();
      return reply.code(400).send({ error: 'Nome de arquivo inválido.' });
    }

    const resolved = await verification.resolveUniqueDestination(safeFilename);
    if (!resolved) {
      data.file.resume();
      return reply.code(400).send({ error: 'Caminho de destino não permitido.' });
    }

    const writeStream = fs.createWriteStream(resolved.destination, {
      highWaterMark: 262144
    });

    try {
      await pipeline(data.file, writeStream);
    } catch (err) {
      await fs.promises.unlink(resolved.destination).catch(() => {});
      request.log.error(err);
      return reply.code(500).send({ error: 'Falha ao salvar o arquivo.' });
    }

    return reply.code(201).send({
      message: 'Upload concluído com sucesso',
      filename: resolved.filename
    });
  });
}