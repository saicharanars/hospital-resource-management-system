// 1. Import stdSerializers directly
import { pino, stdSerializers } from 'pino'; 
import { pinoHttp } from 'pino-http';
import { randomUUID } from 'node:crypto';

const IS_DEV = process.env.NODE_ENV === 'development';
const LOG_LEVEL = process.env.LOG_LEVEL || 'info';

const transport = IS_DEV
  ? {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:standard',
        ignore: 'pid,hostname',
        singleLine: false,
      },
    }
  : undefined;

export const logger = pino({
  level: LOG_LEVEL,
  transport: transport,
  redact: {
    paths: [
      'req.headers.authorization', 
      'req.headers.cookie',
      'req.body.password', 
      'req.body.token', 
      'user.email',
      'user.phoneNumber'
    ],
    remove: true,
  },
});

export const expressLogger = pinoHttp({
  logger,

  genReqId: function (req, res) {
    const existingID = req.id ?? (req.headers["x-request-id"] as string);
    if (existingID) return existingID;
    
    const id = randomUUID();
    res.setHeader('X-Request-Id', id);
    return id;
  },

  customLogLevel: (_req, res, err) => {
    if (res.statusCode >= 400 && res.statusCode < 500) return 'warn';
    if (res.statusCode >= 500 || err) return 'error';
    return 'info';
  },

  customSuccessMessage: (req, res) => `HTTP ${req.method} ${req.url} - ${res.statusCode}`,
  customErrorMessage: (req) => `HTTP ${req.method} ${req.url} - Failed`,



  serializers: {
    req: (req) => {
      if (IS_DEV) return undefined;
      return stdSerializers.req(req); 
    },
    res: (res) => {
      if (IS_DEV) return undefined;
      return stdSerializers.res(res);
    },
    err: stdSerializers.err, 
  },
});
