import express, {
  ErrorRequestHandler,
  urlencoded,
  NextFunction,
  Response,
  Request,
} from 'express';
import {
  ApiError,
  InternalError,
  ZodValidationError,
} from '@/hrms-server/common';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import doctoravailabilityroute from './src/doctoravailabilty/doctoravailability.router';
import doctorappointmentroute from './src/appointments/appointment.route';
const host = process.env.HOST ?? 'localhost';
const port = process.env.PORT ? Number(process.env.PORT) : 4002;
if (!process.env.APPOINTMENT_SERVICE_DB_URL) {
  throw new InternalError('APPOINTMENT_SERVICE_DB_URL is not set');
}

const APPOINTMENT_SERVICE_DB_URL = process.env
  .APPOINTMENT_SERVICE_DB_URL as string;

const app = express();

const errorHandler: ErrorRequestHandler = (
  err, // Error
  _req: Request, // Request
  res: Response, // Response
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction // NextFunction  ← required!
) => {
  console.error('[ERROR]', err);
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
  // ✅ Handle JWT errors and other errors
  if (err instanceof Error) {
    // Check error name for JWT errors
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Invalid or expired token',
        error: err.message,
      });
    }

    // Default error response
    return res.status(500).json({
      message: err.message || 'internal server error',
    });
  }

  return res.status(500).json({ message: 'Internal server error' });
};
app.use(express.json());
app.use(cookieParser()); //

app.use(urlencoded({ extended: true }));
app.get('/', (req, res) => {
  res.send({ message: 'Hello API' });
});
app.use('/doctors', doctoravailabilityroute);
app.use('/appointments', doctorappointmentroute);

app.use(errorHandler);
mongoose
  .connect(APPOINTMENT_SERVICE_DB_URL)
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch((error) => {
    console.error(
      `Error connecting to MongoDB:${APPOINTMENT_SERVICE_DB_URL}`,
      error
    );
    console.log(APPOINTMENT_SERVICE_DB_URL, '????');
    process.exit(1);
  });
app.listen(port, host, () => {
  console.log(`[ ready ] http://${host}:${port}`);
});
