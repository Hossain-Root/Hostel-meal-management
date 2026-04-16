import { NextResponse } from 'next/server';
import { getMealRequestsCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';

/**
 * GET /api/meal-requests/pending
 * Lists all pending meal off requests for admins to review.
 */
export async function GET() {
    try {
        const session = await getSession();

        // 🛡️ Security Check: Only admin or super_admin
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            return NextResponse.json(
                { success: false, error: 'Forbidden: Admin access required.' },
                { status: 403 }
            );
        }

        const mealReqCol = await getMealRequestsCollection();

        // Use an aggregation to join with the user's name/roll
        const pendingRequests = await mealReqCol.aggregate([
            { $match: { status: 'pending' } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'studentId',
                    foreignField: '_id',
                    as: 'studentInfo'
                }
            },
            { $unwind: '$studentInfo' },
            {
                $project: {
                    _id: 1,
                    fromDate: 1,
                    toDate: 1,
                    reason: 1,
                    createdAt: 1,
                    studentName: '$studentInfo.name',
                    studentRoll: '$studentInfo.roll'
                }
            },
            { $sort: { createdAt: -1 } }
        ]).toArray();

        return NextResponse.json({
            success: true,
            count: pendingRequests.length,
            data: pendingRequests,
        });

    } catch (error: any) {
        console.error('Pending Meal Requests Fetch Error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch pending requests.', details: error.message },
            { status: 500 }
        );
    }
}
