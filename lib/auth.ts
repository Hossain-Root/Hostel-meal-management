import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

const secretKey = process.env.JWT_SECRET || 'your-default-secret-key-at-least-32-chars-long';
const key = new TextEncoder().encode(secretKey);

/**
 * 🔐 Authentication Utilities (Senior Backend Patterns)
 */

export async function hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(12); // Higher salt for better security
    return await bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
}

/**
 * 🎫 JWT Generation (jose)
 */
export async function encrypt(payload: any) {
    return await new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('24h') // 24-hour expiration for security
        .sign(key);
}

/**
 * 🎫 JWT Verification
 */
export async function decrypt(token: string): Promise<any> {
    const { payload } = await jwtVerify(token, key, {
        algorithms: ['HS256'],
    });
    return payload;
}

/**
 * 🍪 Session Cookie Management (Strict Security)
 */
export async function login(user: { id: string; role: string; email?: string; name?: string; roll?: string }) {
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    const session = await encrypt({ ...user, expires });

    const cookieStore = await cookies();
    cookieStore.set('session', session, {
        expires,
        httpOnly: true, // 🚫 Cannot be accessed by client JS
        secure: true, // 🔒 Only sent over HTTPS
        sameSite: 'strict', // 🛡️ Prevent CSRF attacks
        path: '/',
    });
}

export async function logout() {
    const cookieStore = await cookies();
    cookieStore.set('session', '', { expires: new Date(0) });
}

export async function getSession(req?: NextRequest) {
    let session;

    if (req) {
        session = req.cookies.get('session')?.value;
    } else {
        try {
            const cookieStore = await cookies();
            session = cookieStore.get('session')?.value;
        } catch (e) {
            // Handle cases where cookies() can't be called (e.g. edge context)
        }
    }

    if (!session) return null;
    try {
        return await decrypt(session);
    } catch (e) {
        return null;
    }
}
