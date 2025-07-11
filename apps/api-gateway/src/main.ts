import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { appointmentProxy, doctorProxy, userProxy } from './config';
import { createDocument } from 'zod-openapi';
import swaggerUi from 'swagger-ui-express';
import { appointmentPaths } from './docs/appointment';
import { userPaths } from './docs/users';
import { getEnvVar } from '@/hrms-server/common';
import { createClient, RedisClientType } from 'redis';
import { RedisStore } from 'rate-limit-redis';

async function startServer() {
  const url = getEnvVar('APP_URL');

  const client: RedisClientType = createClient({
    username: getEnvVar('REDIS_USERNAME'),
    password: getEnvVar('REDIS_PASSWORD'),
    socket: {
      host: getEnvVar('REDIS_HOST'),
      port: Number(getEnvVar('REDIS_PORT')),
    },
  });

  client.on('connect', () => console.log('Redis: Cache is connecting'));
  client.on('ready', () => console.log('Redis: Cache is ready'));
  client.on('end', () => console.log('Redis: Cache disconnected'));
  client.on('reconnecting', () => console.log('Redis: Cache is reconnecting'));
  client.on('error', (err) =>
    console.error(`Redis client error: ${err.message}`)
  );

  await client.connect();

  const app = express();

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    ipv6Subnet: 56, // Note: This might cause issues if not behind a proxy properly, but okay for now
    store: new RedisStore({
      sendCommand: (...args: string[]) => client.sendCommand(args),
    }),
  });

  const document = createDocument({
    openapi: '3.1.0',
    info: {
      title: 'HRMS API',
      version: '1.0.0',
      description: 'API Documentation',
    },
    servers: [{ url }],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    paths: {
      ...appointmentPaths,
      ...userPaths,
    },
  });

  app.use(limiter);
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(document));

  app.get('/v1/api-docs', (req, res) => res.json(document));
  app.get('/', (req, res) => {
    res.send({ message: 'Hello API' });
  });

  app.use('/appointments', appointmentProxy);
  app.use('/doctors', doctorProxy);
  app.use('/users', userProxy);

  app.listen(() => {
    console.log(`[ ready ] ${url}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
