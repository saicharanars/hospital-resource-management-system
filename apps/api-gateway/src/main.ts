import express, {
  ErrorRequestHandler,
  Request,
  Response,
  NextFunction,
} from 'express';
import { rateLimit } from 'express-rate-limit';
import { appointmentProxy, doctorProxy, userProxy } from './config';
import { createDocument } from 'zod-openapi';
import swaggerUi from 'swagger-ui-express';
import { appointmentPaths } from './docs/appointment';
import { userPaths } from './docs/users';
import {
  ApiError,
  getEnvVar,
  ZodValidationError,
  expressLogger,
  logger,
} from '@/hrms-server/common';
import { createClient, RedisClientType } from 'redis';
import { RedisStore } from 'rate-limit-redis';
import helmet from 'helmet';
import cors from 'cors';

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

  const errorHandler: ErrorRequestHandler = (
    err,
    _req: Request,
    res: Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: NextFunction
  ) => {
    logger.error('[ERROR]', err);
    if (err instanceof ApiError) {
      return res.status(err.statusCode).json({
        message: err.message,
        errorCode: err.errorCode,
      });
    }
    if (err instanceof ZodValidationError) {
      return res.status(err.statusCode).json({
        message: err.message,
        errorCode: err.errorCode,
      });
    }
    if (err instanceof Error) {
      if (
        err.name === 'JsonWebTokenError' ||
        err.name === 'TokenExpiredError'
      ) {
        return res.status(401).json({
          message: 'Invalid or expired token',
          error: err.message,
        });
      }

      return res.status(500).json({
        message: err.message || 'internal server error',
      });
    }

    return res.status(500).json({ message: 'Internal server error' });
  };

  client.on('connect', () => logger.info('Redis: Cache is connecting'));
  client.on('ready', () => logger.info('Redis: Cache is ready'));
  client.on('end', () => logger.info('Redis: Cache disconnected'));
  client.on('reconnecting', () => logger.info('Redis: Cache is reconnecting'));
  client.on('error', (err) =>
    logger.error(`Redis client error: ${err.message}`)
  );
  const corsOptions = {
    origin: getEnvVar('FRONTEND_URL'),
    optionsSuccessStatus: 200,
  };

  await client.connect();

  const app = express();
  app.use(expressLogger);
  app.use(helmet());
  app.use(cors(corsOptions));
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    ipv6Subnet: 56,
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

  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(document));

  app.get('/v1/api-docs', (req, res) => res.json(document));

  app.use('/appointments', appointmentProxy);
  app.use('/doctors', doctorProxy);
  app.use('/users', userProxy);
  app.use(limiter);
  app.use(errorHandler);

  app.listen(() => {
    logger.info(`[ ready ] ${url}`);
  });
}

startServer().catch((err) => {
  logger.error('Failed to start server:', err);
  process.exit(1);
});
