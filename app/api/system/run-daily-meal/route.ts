import { NextRequest, NextResponse } from 'next/server';
import { getUsersCollection, getMealsCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { Meal } from '@/types';
import { handleApiError, ApiError } from '@/lib/errors';

/**
 * 🍱 Default Meal Values
 */
const DEFAULT_VALUES = { breakfast: 0.5, lunch: 1, dinner: 1, total: 2.5 };

/**
 * POST /api/system/run-daily-meal
 * Cron-style job to generate daily meal records for all active students.
 */
export async function POST(req: NextRequest) {
    try {
        const session = await getSession();
        const cronSecret = req.headers.get('Authorization');
        const isCronTrigger = cronSecret === `Bearer ${process.env.CRON_SECRET}`;
        const isAdmin = session && (session.role === 'admin' || session.role === 'super_admin');

        if (!isAdmin && !isCronTrigger) {
            throw new ApiError('Unauthorized: Admin access or valid Cron Secret required.', 401);
        }

        const usersCol = await getUsersCollection();
        const mealsCol = await getMealsCollection();

        // 1. Fetch only active student IDs
        const activeStudents = await usersCol
            .find({ role: 'student', status: 'active' })
            .project({ _id: 1 })
            .toArray();

        if (activeStudents.length === 0) {
            return NextResponse.json({ success: true, message: 'No active students found.', mealsGenerated: 0 });
        }

        // 2. Prepare timestamp constants (Today at midnight UTC)
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        const dateISO = today.toISOString();
        const month = today.getUTCMonth() + 1;
        const year = today.getUTCFullYear();

        let count = 0;
        let skipped = 0;

        // 3. Process each student with duplication prevention
        const mealOps = activeStudents.map(async (student) => {
            // Use MongoDB findOne with atomic check (no race condition here if index is unique)
            // Check if meal already exists
            const exists = await mealsCol.findOne({
                studentId: student._id,
                date: dateISO
            });

            if (!exists) {
                const newMeal: Meal = {
                    studentId: student._id,
                    date: dateISO,
                    ...DEFAULT_VALUES,
                    month,
                    year,
                };
                await mealsCol.insertOne(newMeal);
                count++;
            } else {
                skipped++;
            }
        });

        await Promise.all(mealOps);

        return NextResponse.json({
            success: true,
            message: 'Processing complete.',
            date: dateISO,
            results: { totalStudents: activeStudents.length, generated: count, skipped }
        });

    } catch (error: any) {
        return handleApiError(error);
    }
}
