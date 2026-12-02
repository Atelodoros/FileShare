import Fastify from 'fastify';
import multipart from '@fastify/multipart';
import fastifyStatic from '@fastify/static';
import fs from 'node:fs';
import path from 'node:path';
import Verification from './classes/Verification.js';
import uploadRoutes from './routes/upload.js';
import downloadRoutes from './routes/download.js';
import fileRoutes from './routes/files.js';
import deleteRoutes from './routes/delete.js';

const app = Fastify({ logger: true });

await app.register(multipart);

const uploadDir = path.resolve('storage');
const publicDir = path.resolve('public');

fs.mkdirSync(uploadDir, { recursive: true });
fs.mkdirSync(publicDir, { recursive: true });

await app.register(fastifyStatic, {
  root: publicDir,
  prefix: '/'
});

const verification = new Verification(uploadDir);

await app.register(uploadRoutes, { uploadDir, verification });
await app.register(downloadRoutes, { uploadDir, verification });
await app.register(fileRoutes, { uploadDir });
await app.register(deleteRoutes, { uploadDir, verification });

await app.listen({ port: 3000, host: '0.0.0.0' });