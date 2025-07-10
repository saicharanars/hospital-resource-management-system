import express from 'express';
import { appointmentProxy, doctorProxy, userProxy } from './config';
const host = process.env.HOST ?? 'localhost';
const port = process.env.PORT ? Number(process.env.PORT) : 4000;

const app = express();

app.get('/', (req, res) => {
  res.send({ message: 'Hello API' });
});



app.use('/appointments', appointmentProxy);
app.use('/doctors', doctorProxy);
app.use('/users', userProxy);

app.listen(port, host, () => {
  console.log(`[ ready ] http://${host}:${port}`);
});
