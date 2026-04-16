import { NextResponse } from 'next/server';
import { getAdmissionsCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { handleApiError, ApiError } from '@/lib/errors';

/**
 * GET /api/admin/admissions
 * Returns all pending admission requests (Admin only)
 */
export async function GET() {
    try {
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized access.', 403);
        }

        const admissionsCol = await getAdmissionsCollection();
        const admissions = await admissionsCol.find({}).sort({ createdAt: -1 }).toArray();

        return NextResponse.json({ success: true, admissions });
    } catch (error) {
        return handleApiError(error);
    }
}
