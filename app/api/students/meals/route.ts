import { NextResponse } from 'next/server';
import { getMealsCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { handleApiError, ApiError } from '@/lib/errors';

/**
 * GET /api/students/meals
 * Fetch student's meal history for a specific month/year.
 */
export async function GET(req: Request) {
    try {
        const session = await getSession();
        if (!session) throw new ApiError('Unauthorized', 401);

        const url = new URL(req.url);
        const month = parseInt(url.searchParams.get('month') || '');
        const year = parseInt(url.searchParams.get('year') || '');

        if (!month || !year) throw new ApiError('Month and year required', 400);

        const mealsCol = await getMealsCollection();
        const meals = await mealsCol.find({
            studentId: session.id,
            month,
            year
        }).toArray();

        return NextResponse.json({ success: true, meals });
    } catch (error) {
        return handleApiError(error);
    }
}
