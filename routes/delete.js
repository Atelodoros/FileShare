import fs from 'node:fs';

export default async function deleteRoutes(fastify, options) {
  const { verification } = options;

  fastify.delete('/files/:filename', async (request, reply) => {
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

    try {
      await fs.promises.unlink(filePath);
    } catch (err) {
      request.log.error(err);
      return reply.code(500).send({ error: 'Falha ao excluir o arquivo.' });
    }

    return reply.send({ message: 'Arquivo excluído com sucesso', filename: safeFilename });
  });
}