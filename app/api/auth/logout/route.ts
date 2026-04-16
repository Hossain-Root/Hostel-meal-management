import { NextResponse } from 'next/server';
import { logout } from '@/lib/auth';

/**
 * POST /api/auth/logout
 * Clears the session cookie.
 */
export async function POST() {
    try {
        await logout();
        return NextResponse.json({
            success: true,
            message: 'Logged out successfully'
        });
    } catch (error: any) {
        console.error('Logout Error:', error);
        return NextResponse.json(
            { success: false, error: 'An unexpected error occurred during logout.', details: error.message },
            { status: 500 }
        );
    }
}
