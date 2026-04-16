import { NextResponse } from 'next/server';
import { getMillOffCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { handleApiError, ApiError } from '@/lib/errors';

/**
 * POST /api/students/milloff
 * Submit an application to turn off meals for specific dates.
 */
export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session || session.role !== 'student') {
            throw new ApiError('Unauthorized. Only students can apply for meal off.', 401);
        }

        const { fromDate, toDate, reason } = await req.json();

        if (!fromDate || !toDate || !reason) {
            throw new ApiError('Please provide all required fields.', 400);
        }

        const millOffCol = await getMillOffCollection();

        const newRequest = {
            studentId: session.id,
            studentName: session.name || 'N/A',
            roll: session.roll || 'N/A',
            fromDate,
            toDate,
            reason,
            status: 'pending',
            createdAt: new Date(),
        };

        const result = await millOffCol.insertOne(newRequest);

        return NextResponse.json({
            success: true,
            message: 'Mill off application submitted for admin approval.',
            id: result.insertedId
        }, { status: 201 });

    } catch (error) {
        return handleApiError(error);
    }
}

/**
 * GET /api/students/milloff
 * Fetch the student's own requests.
 */
export async function GET() {
    try {
        const session = await getSession();
        if (!session) throw new ApiError('Unauthorized', 401);

        const millOffCol = await getMillOffCollection();
        const requests = await millOffCol.find({ studentId: session.id })
            .sort({ createdAt: -1 })
            .toArray();

        return NextResponse.json({ success: true, requests });
    } catch (error) {
        return handleApiError(error);
    }
}
