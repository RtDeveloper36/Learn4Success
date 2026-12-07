import { NextResponse, type NextRequest } from 'next/server';
import { ZodError, type ZodType } from 'zod';
import { ObjectId } from 'mongodb';

/** An error the client can show: `code` maps to an English/Hindi message in lib/client/errors.ts. */
export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    public extra: Record<string, unknown> = {},
  ) {
    super(code);
  }
}

type Handler<C> = (req: NextRequest, ctx: C) => Promise<Response>;

/**
 * Wraps a route handler: same-origin check for changes, JSON errors, and no caching of private data.
 */
export function route<C = unknown>(fn: Handler<C>): Handler<C> {
  return async (req, ctx) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        const origin = req.headers.get('origin');
        if (origin && new URL(origin).host !== req.headers.get('host')) throw new HttpError(403, 'bad_origin');
      }
      const res = await fn(req, ctx);
      if (!res.headers.has('Cache-Control')) res.headers.set('Cache-Control', 'private, no-store');
      return res;
    } catch (e) {
      if (e instanceof HttpError) return NextResponse.json({ error: e.code, ...e.extra }, { status: e.status, headers: { 'Cache-Control': 'no-store' } });
      if (e instanceof ZodError) {
        return NextResponse.json(
          { error: 'invalid', issues: e.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) },
          { status: 400, headers: { 'Cache-Control': 'no-store' } },
        );
      }
      console.error(`[api] ${req.method} ${req.nextUrl.pathname}`, e);
      return NextResponse.json({ error: 'server_error' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
    }
  };
}

export async function readJson<T>(req: NextRequest, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new HttpError(400, 'invalid_json');
  }
  return schema.parse(body);
}

export function oid(id: string): ObjectId {
  if (!ObjectId.isValid(id) || String(new ObjectId(id)) !== id) throw new HttpError(404, 'not_found');
  return new ObjectId(id);
}

export const ok = (data: unknown = { ok: true }, status = 200) => NextResponse.json(data, { status });
