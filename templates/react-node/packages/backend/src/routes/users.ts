/**
 * Layer 4 (Runtime): Express routes — thin, delegates entirely to service layer.
 * May import from: types, config, repository, service.
 */
import { Router } from 'express';
import { editUser, getUserById, listUsers, registerUser, removeUser } from '../service/index.js';

export const usersRouter = Router();

usersRouter.get('/', (req, res) => {
  const page = Number(req.query['page'] ?? 1);
  const pageSize = Number(req.query['pageSize'] ?? 20);
  res.json(listUsers(page, pageSize));
});

usersRouter.get('/:id', (req, res) => {
  const result = getUserById(req.params['id']!);
  if (!result.ok) return res.status(result.error.statusCode).json({ error: result.error });
  res.json(result.data);
});

usersRouter.post('/', (req, res) => {
  const result = registerUser(req.body as { email: string; name?: string });
  if (!result.ok) return res.status(result.error.statusCode).json({ error: result.error });
  res.status(201).json(result.data);
});

usersRouter.patch('/:id', (req, res) => {
  const result = editUser(req.params['id']!, req.body as { email?: string; name?: string });
  if (!result.ok) return res.status(result.error.statusCode).json({ error: result.error });
  res.json(result.data);
});

usersRouter.delete('/:id', (req, res) => {
  const result = removeUser(req.params['id']!);
  if (!result.ok) return res.status(result.error.statusCode).json({ error: result.error });
  res.status(204).send();
});
