import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const secretKey = process.env.JWT_SECRET || 'your-default-secret-key-at-least-32-chars-long';
const key = new TextEncoder().encode(secretKey);

// Simple Rate Limiting (Memory Based for Demo)
// Note: In real production, this would use Redis/Upstash for cross-instance state
const ipRateLimit = new Map<string, { count: number, lastTime: number }>();
const RATE_LIMIT_EXPIRY = 60 * 1000; // 1 minute
const MAX_REQUESTS = 100; // 100 requests per minute

/**
 * Next.js Middleware for Route Protection and Role-Based Access Control
 */
export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const ip = (request as any).ip || 'anonymous';
    const sessionToken = request.cookies.get('session')?.value;

    // --- 1. Basic Rate Limiting ---
    const now = Date.now();
    const rateLimit = ipRateLimit.get(ip);
    if (rateLimit && (now - rateLimit.lastTime < RATE_LIMIT_EXPIRY)) {
        if (rateLimit.count >= MAX_REQUESTS) {
            return NextResponse.json({ success: false, error: 'Too many requests. Please try again later.' }, { status: 429 });
        }
        rateLimit.count++;
    } else {
        ipRateLimit.set(ip, { count: 1, lastTime: now });
    }

    // --- 2. Public Paths (Auth Exemption) ---
    const publicPaths = ['/api/auth/login', '/api/setup', '/api/students/admission', '/api/admin/seed', '/login', '/admission', '/', '/admin/login'];
    if (publicPaths.includes(pathname) || pathname.startsWith('/_next') || pathname.includes('favicon.ico')) {
        return NextResponse.next();
    }

    // --- 3. Unauthorized Check ---
    if (!sessionToken) {
        if (pathname.startsWith('/api')) {
            return NextResponse.json({ success: false, error: 'Unauthorized: Session required.' }, { status: 401 });
        }
        return NextResponse.redirect(new URL('/login', request.url));
    }

    // --- 4. Verify Session & Role-Based Guard ---
    try {
        const { payload } = await jwtVerify(sessionToken, key, {
            algorithms: ['HS256'],
        });

        // 🛑 Admin Guard
        if (pathname.startsWith('/api/admin') || pathname.startsWith('/api/system') || pathname.startsWith('/api/hostel')) {
            if (payload.role !== 'admin' && payload.role !== 'super_admin') {
                return NextResponse.json({ success: false, error: 'Forbidden: Admin access required.' }, { status: 403 });
            }
        }

        // 🌟 Super Admin Guard
        if (pathname.startsWith('/api/super-admin') && payload.role !== 'super_admin') {
            return NextResponse.json({ success: false, error: 'Forbidden: Super Admin access required.' }, { status: 403 });
        }

        // 🍲 Student specific guards (if needed)
        // ...

        return NextResponse.next();
    } catch (error) {
        console.error('Middleware Verification Error:', error);
        const response = pathname.startsWith('/api')
            ? NextResponse.json({ success: false, error: 'Session expired or invalid.' }, { status: 401 })
            : NextResponse.redirect(new URL('/login', request.url));

        // Clear the defective cookie
        response.cookies.delete('session');
        return response;
    }
}

/**
 * Configure which paths the middleware should apply to
 */
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!_next/static|_next/image|favicon.ico).*)',
    ],
};
