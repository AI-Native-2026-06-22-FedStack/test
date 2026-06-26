/**
 * /api/items — simple in-memory CRUD for training purposes
 *
 * This is a teaching prop. In a real federal system:
 *   - Data would be persisted to a database
 *   - Authentication/authorization middleware would be applied
 *   - Input validation would include classification-level checks
 *   - Audit logging would record who created/modified what and when
 *
 * This file demonstrates:
 *   - Zod input validation (no raw req.body access)
 *   - Generic error messages (no internal details in 4xx/5xx)
 *   - No PII in log output
 *   - ISO 8601 timestamps on all records
 */

import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AppError } from '../errors.js';

export const itemsRouter = Router();

// ─── Schema (input validation) ───────────────────────────────────────────────

const CreateItemSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
});

type CreateItem = z.infer<typeof CreateItemSchema>;

// ─── In-memory store (teaching prop only) ────────────────────────────────────

interface Item {
  id: string;
  name: string;
  description?: string;
  createdAt: string;   // ISO 8601 UTC
}

const store = new Map<string, Item>();
let counter = 1;

// ─── Routes ──────────────────────────────────────────────────────────────────

// GET /api/items
itemsRouter.get('/', (_req: Request, res: Response) => {
  res.json({ items: [...store.values()] });
});

// GET /api/items/:id
itemsRouter.get('/:id', (req: Request, res: Response) => {
  const item = store.get(req.params['id'] ?? '');
  if (!item) throw AppError.notFound('Item');
  res.json(item);
});

// POST /api/items
itemsRouter.post('/', (req: Request, res: Response, next: NextFunction) => {
  const result = CreateItemSchema.safeParse(req.body);
  if (!result.success) {
    // Return Zod's validation errors, but strip any internal path references
    // Federal requirement: 400 messages must be helpful but generic
    next(AppError.badRequest('Invalid request body: ' + result.error.issues.map(i => i.message).join(', ')));
    return;
  }

  const body: CreateItem = result.data;
  const id = String(counter++);
  const item: Item = {
    id,
    name: body.name,
    description: body.description,
    createdAt: new Date().toISOString(),
  };

  store.set(id, item);

  // Note: do NOT log body.name here — user-provided input in logs without sanitization
  // violates the AGENTS.md logging rule
  console.log(`${new Date().toISOString()} POST /api/items id=${id} created`);

  res.status(201).json(item);
});

// DELETE /api/items/:id
itemsRouter.delete('/:id', (req: Request, res: Response) => {
  const id = req.params['id'] ?? '';
  if (!store.has(id)) throw AppError.notFound('Item');
  store.delete(id);
  console.log(`${new Date().toISOString()} DELETE /api/items id=${id}`);
  res.status(204).send();
});
