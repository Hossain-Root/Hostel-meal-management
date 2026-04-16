import { NextResponse } from 'next/server';
import { getMillOffCollection, getMealsCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { handleApiError, ApiError } from '@/lib/errors';
import { ObjectId } from 'mongodb';

/**
 * GET /api/admin/milloff
 * Fetch all pending mill off requests (Admin only).
 */
export async function GET() {
    try {
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized access.', 403);
        }

        const millOffCol = await getMillOffCollection();
        const requests = await millOffCol.find({ status: 'pending' })
            .sort({ createdAt: -1 })
            .toArray();

        return NextResponse.json({ success: true, requests });
    } catch (error) {
        return handleApiError(error);
    }
}
