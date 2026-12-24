import type { Request, Response } from 'express';
import app from '../server.ts';

/**
 * Vercel Serverless API entry point.
 * Directly delegates /api/* requests to the shared Express app without calling listen().
 * Returns structured JSON on unexpected errors instead of an HTML crash page.
 */
export default function handler(req: Request, res: Response) {
  try {
    return app(req, res);
  } catch (err) {
    res.status(500).json({
      error: 'SERVERLESS_HANDLER_ERROR',
      message: err instanceof Error ? err.message : 'Unexpected server error',
    });
  }
}
