/**
 * FedStack Demo — Express API Server
 *
 * This is a minimal teaching prop, not a production application.
 * It demonstrates:
 *   - Generic error handling (no stack traces in responses)
 *   - No PII logging
 *   - Environment-variable-based configuration (no hardcoded values)
 *   - ISO 8601 timestamps
 *   - Input validation with Zod
 *
 * Federal coding standards applied (see AGENTS.md):
 *   - TypeScript strict mode
 *   - No console.log with user data
 *   - API responses never expose internal paths or stack traces
 *   - All timestamps in UTC ISO 8601 format
 */

import express, { NextFunction, Request, Response } from 'express';
import { healthRouter } from './routes/health.js';
import { itemsRouter } from './routes/items.js';
import { AppError } from './errors.js';

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(express.json({ limit: '10kb' }));

// Request logging — deliberately minimal (no body, no IP)
// Logging user-provided request bodies or IP addresses without justification
// risks PII exposure. Log only what is needed for operational debugging.
app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// ─── Routes ──────────────────────────────────────────────────────────────────

app.use('/health', healthRouter);
app.use('/api/items', itemsRouter);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// ─── Error handler ───────────────────────────────────────────────────────────
// FEDERAL REQUIREMENT: Never expose stack traces or internal paths in responses.
// Catch all errors here, log internally, return a generic message to the client.

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    // Known application error — safe to expose the message
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  // Unknown error — log internally, return generic response
  // Do NOT include: err.stack, err.message (may contain file paths or secrets),
  // or any internal system information.
  console.error('Unhandled error:', err instanceof Error ? err.name : 'Unknown');
  res.status(500).json({ error: 'Internal server error' });
});

// ─── Start ───────────────────────────────────────────────────────────────────

const PORT = parseInt(process.env['PORT'] ?? '3001', 10);

app.listen(PORT, () => {
  console.log(
    `${new Date().toISOString()} Server started on port ${PORT} [env=${process.env['NODE_ENV'] ?? 'development'}]`
  );
});

export { app };
