import { NextResponse } from 'next/server';
import { getMealsCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { handleApiError, ApiError } from '@/lib/errors';
import { ObjectId } from 'mongodb';

/**
 * GET /api/admin/users/[id]/meals
 * Fetch meal history for a specific student (Admin only).
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized access.', 403);
        }

        const url = new URL(req.url);
        const month = parseInt(url.searchParams.get('month') || '');
        const year = parseInt(url.searchParams.get('year') || '');

        if (!month || !year) throw new ApiError('Month and year required', 400);

        const mealsCol = await getMealsCollection();
        const meals = await mealsCol.find({
            studentId: id,
            month,
            year
        }).toArray();

        return NextResponse.json({ success: true, meals });
    } catch (error) {
        return handleApiError(error);
    }
}

/**
 * POST /api/admin/users/[id]/meals
 * Update or insert a meal record for a specific day/student (Admin only).
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized access.', 403);
        }

        const { date, breakfast, lunch, dinner } = await req.json();

        if (!date) throw new ApiError('Date is required', 400);

        const mealsCol = await getMealsCollection();
        const d = new Date(date);
        const total = (breakfast || 0) + (lunch || 0) + (dinner || 0);

        await mealsCol.updateOne(
            { studentId: id, date: date },
            {
                $set: {
                    breakfast,
                    lunch,
                    dinner,
                    total,
                    month: d.getUTCMonth() + 1,
                    year: d.getUTCFullYear()
                }
            },
            { upsert: true }
        );

        return NextResponse.json({ success: true, message: 'Meal record updated.' });
    } catch (error) {
        return handleApiError(error);
    }
}
