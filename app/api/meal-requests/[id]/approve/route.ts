import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getMealRequestsCollection, getMealsCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';

/**
 * PATCH /api/meal-requests/[id]/approve
 * Endpoint for admins to approve a student's meal off request.
 * Automatically updates or prepares future meal records to zero.
 */
export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getSession();

        // 🛡️ Security Check: Only admin or super_admin
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            return NextResponse.json(
                { success: false, error: 'Forbidden: Admin access required.' },
                { status: 403 }
            );
        }

        const { id } = await params;

        if (!id || !ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, error: 'Invalid Request ID.' },
                { status: 400 }
            );
        }

        const mealReqCol = await getMealRequestsCollection();
        const mealsCol = await getMealsCollection();

        // 1. Find the request
        const mealRequest = await mealReqCol.findOne({ _id: new ObjectId(id) });
        if (!mealRequest) {
            return NextResponse.json({ success: false, error: 'Meal off request not found.' }, { status: 404 });
        }

        if (mealRequest.status !== 'pending') {
            return NextResponse.json({ success: false, error: 'Request is already processed.' }, { status: 400 });
        }

        // --- 2. Update status of the request ---
        await mealReqCol.updateOne(
            { _id: new ObjectId(id) },
            { $set: { status: 'approved', updatedAt: new Date() } }
        );

        // --- 3. Update/Prepare meals for that date range ---
        const from = new Date(mealRequest.fromDate as string);
        const to = new Date(mealRequest.toDate as string);

        const dates: string[] = [];
        let current = new Date(from);
        while (current <= to) {
            dates.push(current.toISOString());
            current.setUTCDate(current.getUTCDate() + 1);
        }

        // 🏎️ Performance Tip: Use bulkWrite for high-volume updates
        const bulkOps = dates.map((date) => ({
            updateOne: {
                filter: {
                    studentId: new ObjectId(mealRequest.studentId as string),
                    date: date
                },
                update: {
                    $set: {
                        breakfast: 0,
                        lunch: 0,
                        dinner: 0,
                        total: 0,
                        month: new Date(date).getUTCMonth() + 1,
                        year: new Date(date).getUTCFullYear()
                    }
                },
                upsert: true, // If meal doesn't exist yet, create it as 'off'
            },
        }));

        const result = await mealsCol.bulkWrite(bulkOps);

        return NextResponse.json({
            success: true,
            message: 'Meal off request approved. Meal records updated to zero for the date range.',
            updatedRecords: result.upsertedCount + result.modifiedCount,
        });

    } catch (error: any) {
        console.error('Approval Error:', error);
        return NextResponse.json(
            { success: false, error: 'Approval failed.', details: error.message },
            { status: 500 }
        );
    }
}
