import express, {
  ErrorRequestHandler,
  NextFunction,
  Response,
  Request,
  urlencoded,
} from 'express';
import cookieParser from 'cookie-parser';
import { common, ApiError, ZodValidationError, expressLogger, logger } from '@/hrms-server/common';
import userroute from './users/user.route';
const host = process.env.HOST ?? 'localhost';
const port = process.env.PORT ? Number(process.env.PORT) : 4001;

const app = express();

const errorHandler: ErrorRequestHandler = (
  err, // Error
  _req: Request, // Request
  res: Response, // Response
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction // NextFunction  ← required!
) => {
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
  return res.status(500).json({ message: 'Internal server error' });
};
app.use(expressLogger)

app.use(express.json());
app.use(cookieParser()); // 

app.use(urlencoded({ extended: true }));
app.get('/hello', (req, res) => {
  const message: string = common();
  res.send({ message: 'dfji', jfh: message });
});
app.use('/users', userroute);

app.use(errorHandler);

app.listen(port, host, () => {
  logger.info(`[ ready ] http://${host}:${port}`);
});
