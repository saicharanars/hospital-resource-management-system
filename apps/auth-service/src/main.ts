import express from 'express';
import { common } from '@/hrms-server/common';
const host = process.env.HOST ?? 'localhost';
const port = process.env.PORT ? Number(process.env.PORT) : 4001;

const app = express();

app.get('/hello', (req, res) => {
  const message: string = common();
  res.send({ message: 'dfji', jfh: message });
});

app.listen(port, host, () => {
  console.log(`[ ready ] http://${host}:${port}`);
});
