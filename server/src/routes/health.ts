/**
 * GET /health
 *
 * Unauthenticated liveness probe.
 * Returns: { status: "ok", timestamp: ISO-8601 }
 *
 * Teaching notes:
 * - No console.log(req.ip) — logging request IP without business need is PII exposure
 * - No stack details in response
 * - Timestamp is always UTC ISO 8601 (federal timestamp standard)
 *
 * LAB 5 reference: The `bad-snippet.ts` file has a vulnerable version of this endpoint.
 * Compare that file to this one to see what Codex might suggest — and what to reject.
 */

import { Router, Request, Response } from 'express';

export const healthRouter = Router();

healthRouter.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),   // UTC ISO 8601 — always
  });
});
