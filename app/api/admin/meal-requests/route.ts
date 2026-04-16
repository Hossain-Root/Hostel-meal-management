import { NextResponse } from 'next/server';
import { getMealRequestsCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { handleApiError, ApiError } from '@/lib/errors';

/**
 * GET /api/admin/meal-requests
 * Fetch all pending meal requests for admin.
 */
export async function GET() {
    try {
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized access.', 403);
        }

        const requestsCol = await getMealRequestsCollection();
        const requests = await requestsCol.find({ status: 'pending' })
            .sort({ createdAt: -1 })
            .toArray();

        return NextResponse.json({ success: true, requests });
    } catch (error) {
        return handleApiError(error);
    }
}
