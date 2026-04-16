import { NextResponse } from 'next/server';
import { getMillOffCollection, getMealsCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { handleApiError, ApiError } from '@/lib/errors';
import { ObjectId } from 'mongodb';

/**
 * POST /api/admin/milloff/[id]/approve
 * Approve a mill off request and update the student's meal chart (Admin only).
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized access.', 403);
        }

        const body = await req.json().catch(() => ({}));
        const millOffCol = await getMillOffCollection();
        const request = await millOffCol.findOne({ _id: new ObjectId(id) });

        if (!request) throw new ApiError('Request not found.', 404);

        // Determine which dates to use: body supplied or DB stored
        const finalFromDate = body.fromDate || request.fromDate;
        const finalToDate = body.toDate || request.toDate;

        // Update request status to 'approved' and save the potentially updated dates
        await millOffCol.updateOne(
            { _id: new ObjectId(id) },
            { 
                $set: { 
                    status: 'approved',
                    fromDate: finalFromDate,
                    toDate: finalToDate,
                    originalFromDate: request.fromDate, // Keep record of original request
                    originalToDate: request.toDate
                } 
            }
        );

        // Update the actual meals collection to zero out meals for requested dates
        const mealsCol = await getMealsCollection();

        const fromDateObj = new Date(finalFromDate);
        const toDateObj = new Date(finalToDate);

        // Loop through dates and zero out meals
        for (let d = new Date(fromDateObj); d <= toDateObj; d.setDate(d.getDate() + 1)) {
            const dateStr = d.toISOString().split('T')[0];
            await mealsCol.updateOne(
                { studentId: request.studentId, date: dateStr },
                {
                    $set: {
                        breakfast: 0,
                        lunch: 0,
                        dinner: 0,
                        total: 0,
                        month: d.getUTCMonth() + 1,
                        year: d.getUTCFullYear()
                    }
                },
                { upsert: true }
            );
        }

        return NextResponse.json({
            success: true,
            message: 'Mill off application approved and meal chart updated.'
        });

    } catch (error) {
        return handleApiError(error);
    }
}

/**
 * DELETE /api/admin/milloff/[id]
 * Reject a mill off request (Admin only).
 */
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized access.', 403);
        }

        const millOffCol = await getMillOffCollection();
        await millOffCol.updateOne({ _id: new ObjectId(id) }, { $set: { status: 'rejected' } });

        return NextResponse.json({ success: true, message: 'Mill off application rejected.' });

    } catch (error) {
        return handleApiError(error);
    }
}
