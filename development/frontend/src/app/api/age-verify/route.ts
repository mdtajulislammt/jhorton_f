import { NextRequest, NextResponse } from 'next/server';
import {
  AGE_COOKIE_NAME,
  AGE_COOKIE_OPTIONS,
  DEMO_MODE,
  signAgeToken,
  verifyAgeToken,
} from '@/lib/session';

// TODO-DEMO (26 Nov 2026): Frontend-only design demo for the client.
// The backend is not deployed yet, so /api/* rewrites to a backend that does
// not exist and the age gate always failed with "Verification failed".
// While NEXT_PUBLIC_DEMO_MODE=true this route signs the owt_age cookie
// locally (same token format as the backend). When demo mode is off it
// proxies to the real backend, preserving production behaviour.
// REVERT when the backend is deployed: set NEXT_PUBLIC_DEMO_MODE=false (or
// remove it), set real session secrets, and this route can be deleted so the
// next.config rewrite handles /api/age-verify again. Tracked in test.md
// ("Demo mode revert").

const BACKEND_URL =
  process.env.INTERNAL_BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  'http://127.0.0.1:4000';

async function proxyToBackend(request: NextRequest): Promise<NextResponse> {
  const body = request.method === 'POST' ? await request.text() : undefined;
  const res = await fetch(`${BACKEND_URL}/api/age-verify`, {
    method: request.method,
    headers: {
      'Content-Type': 'application/json',
      ...(request.headers.get('cookie') ? { Cookie: request.headers.get('cookie')! } : {}),
      ...(request.headers.get('x-forwarded-for')
        ? { 'x-forwarded-for': request.headers.get('x-forwarded-for')! }
        : {}),
      ...(request.headers.get('user-agent')
        ? { 'user-agent': request.headers.get('user-agent')! }
        : {}),
    },
    body,
    cache: 'no-store',
  });
  const data = await res.json().catch(() => null);
  const response = NextResponse.json(data ?? { success: false }, { status: res.status });
  const setCookie = res.headers.get('set-cookie');
  if (setCookie) response.headers.set('set-cookie', setCookie);
  return response;
}

export async function POST(request: NextRequest) {
  if (!DEMO_MODE) return proxyToBackend(request);

  const body = (await request.json().catch(() => null)) as { confirmed21Plus?: boolean } | null;
  if (typeof body?.confirmed21Plus !== 'boolean') {
    return NextResponse.json(
      {
        success: false,
        statusCode: 400,
        error: {
          code: 'BAD_REQUEST',
          message: 'Invalid payload. confirmed21Plus boolean is required.',
          details: [{ field: 'confirmed21Plus', message: 'Must be a boolean' }],
        },
        timestamp: new Date().toISOString(),
      },
      { status: 400 }
    );
  }

  if (!body.confirmed21Plus) {
    const response = NextResponse.json(
      {
        success: false,
        statusCode: 403,
        error: { code: 'FORBIDDEN', message: 'You must be 21 or older to enter Owtlet.' },
        timestamp: new Date().toISOString(),
      },
      { status: 403 }
    );
    response.cookies.delete(AGE_COOKIE_NAME);
    return response;
  }

  const { token, expiresAt } = await signAgeToken();
  const response = NextResponse.json(
    {
      success: true,
      statusCode: 200,
      data: { verified: true, expiresAt: expiresAt.toISOString() },
      message: 'Age verified',
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
  response.cookies.set(AGE_COOKIE_NAME, token, { ...AGE_COOKIE_OPTIONS, expires: expiresAt });
  return response;
}

export async function GET(request: NextRequest) {
  if (!DEMO_MODE) return proxyToBackend(request);

  const token = request.cookies.get(AGE_COOKIE_NAME)?.value;
  const result = await verifyAgeToken(token);
  if (result.valid && result.expiresAt) {
    return NextResponse.json({ verified: true, expiresAt: result.expiresAt.toISOString() });
  }
  return NextResponse.json({ verified: false, reason: result.reason || 'MISSING' });
}
