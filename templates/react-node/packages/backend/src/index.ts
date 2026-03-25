import express from 'express';
import { env } from './config/env.js';
import { usersRouter } from './routes/users.js';

const app = express();
app.use(express.json());

app.use('/api/users', usersRouter);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(env.PORT, () => {
  console.log(`Backend running on http://localhost:${env.PORT}`);
});
