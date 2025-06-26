import nodemailer from 'nodemailer';
import 'dotenv/config';
import { InternalError } from './customerrors.js';
const host = process.env.SMTP_SERVER;
const port = process.env.SMTP_PORT;
const login = process.env.SMTP_LOGIN;
const key = process.env.SMTP_KEY;

if (!host || !port || !login || !key) {
  throw new InternalError('SMTP credmtials  is not defined');
}

export const mailer = nodemailer.createTransport({
  host: host,
  port: Number(port),
  secure: false,
  auth: {
    user: login,
    pass: key,
  },
});
