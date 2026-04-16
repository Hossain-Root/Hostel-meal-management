import { NextResponse } from 'next/server';
import { getUsersCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';

/**
 * GET /api/students/pending
 * Lists all pending student admission applications.
 */
export async function GET() {
    try {
        const session = await getSession();

        // Role check: Only admin or super_admin
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            return NextResponse.json(
                { success: false, error: 'Forbidden: Unauthorized access.' },
                { status: 403 }
            );
        }

        const usersCol = await getUsersCollection();

        const pendingStudents = await usersCol
            .find({ role: 'student', status: 'pending' })
            .sort({ createdAt: -1 })
            .toArray();

        return NextResponse.json({
            success: true,
            count: pendingStudents.length,
            data: pendingStudents,
        });

    } catch (error: any) {
        console.error('Pending Students Fetch Error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch pending student applications.', details: error.message },
            { status: 500 }
        );
    }
}
