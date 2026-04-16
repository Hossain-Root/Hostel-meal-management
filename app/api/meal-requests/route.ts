import { NextResponse } from 'next/server';
import { getMealRequestsCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { MealRequestSchema } from '@/lib/validations';
import { handleApiError, ApiError } from '@/lib/errors';

/**
 * GET /api/meal-requests
 * Fetch the logged-in student's meal requests.
 */
export async function GET() {
    try {
        const session = await getSession();
        if (!session || session.role !== 'student') {
            throw new ApiError('Unauthorized. Only students can access their requests.', 401);
        }

        const requestsCol = await getMealRequestsCollection();
        const requests = await requestsCol.find({ studentId: session.id })
            .sort({ createdAt: -1 })
            .toArray();

        return NextResponse.json({ success: true, requests });
    } catch (error) {
        return handleApiError(error);
    }
}

/**
 * POST /api/meal-requests
 * Submit a new meal request (on/off).
 */
export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session || session.role !== 'student') {
            throw new ApiError('Unauthorized. Only students can submit requests.', 401);
        }

        const rawBody = await req.json();
        const data = MealRequestSchema.parse(rawBody);

        const requestsCol = await getMealRequestsCollection();

        const newRequest: any = {
            studentId: session.id,
            studentName: session.name, // denormalized for easier admin view
            roll: session.roll,
            ...data,
            status: 'pending',
            createdAt: new Date(),
        };

        const result = await requestsCol.insertOne(newRequest);

        return NextResponse.json({
            success: true,
            message: 'Meal request submitted for admin approval.',
            id: result.insertedId
        }, { status: 201 });

    } catch (error) {
        return handleApiError(error);
    }
}
