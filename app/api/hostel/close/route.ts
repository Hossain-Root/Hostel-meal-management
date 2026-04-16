import { NextResponse } from 'next/server';
import { getMealsCollection, getUsersCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';

/**
 * POST /api/hostel/close
 * Admin endpoint to zero out meals for all active students in a given range.
 * Used for vacations or temporary hostel closure.
 */
export async function POST(req: Request) {
    try {
        const session = await getSession();

        // 🛡️ Security: Restricted to admin and super_admin roles
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            return NextResponse.json(
                { success: false, error: 'Forbidden: Admin access required.' },
                { status: 403 }
            );
        }

        const { fromDate, toDate } = await req.json();

        // Validation
        if (!fromDate || !toDate) {
            return NextResponse.json(
                { success: false, error: 'From Date and To Date are required.' },
                { status: 400 }
            );
        }

        const start = new Date(fromDate);
        const end = new Date(toDate);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return NextResponse.json({ success: false, error: 'Invalid date format.' }, { status: 400 });
        }

        if (start > end) {
            return NextResponse.json({ success: false, error: 'From Date cannot be after To Date.' }, { status: 400 });
        }

        // Standardize to UTC midnight for consistent filtering
        start.setUTCHours(0, 0, 0, 0);
        end.setUTCHours(0, 0, 0, 0);

        const usersCol = await getUsersCollection();
        const mealsCol = await getMealsCollection();

        // 1. Fetch all active student IDs
        const activeStudents = await usersCol
            .find({ role: 'student', status: 'active' })
            .project({ _id: 1 })
            .toArray();

        if (activeStudents.length === 0) {
            return NextResponse.json({
                success: true,
                message: 'No active students found to update.',
                modifiedCount: 0
            });
        }

        const studentIds = activeStudents.map(student => student._id);

        // 2. Build the date range array for matching existing records
        // Since we are using updateMany on existing records, we filter for dates within the range
        const result = await mealsCol.updateMany(
            {
                studentId: { $in: studentIds },
                date: {
                    $gte: start.toISOString(),
                    $lte: end.toISOString()
                }
            },
            {
                $set: {
                    breakfast: 0,
                    lunch: 0,
                    dinner: 0,
                    total: 0,
                    updatedAt: new Date(),
                    closureNote: 'Hostel closed for vacation/holiday'
                }
            }
        );

        return NextResponse.json({
            success: true,
            message: 'Hostel closure applied to existing meal records.',
            range: {
                from: start.toISOString(),
                to: end.toISOString()
            },
            results: {
                activeStudentsCount: activeStudents.length,
                modifiedCount: result.modifiedCount,
                matchedCount: result.matchedCount
            }
        });

    } catch (error: any) {
        console.error('Hostel Closure Error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to apply hostel closure.', details: error.message },
            { status: 500 }
        );
    }
}
