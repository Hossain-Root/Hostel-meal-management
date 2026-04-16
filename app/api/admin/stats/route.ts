import { NextResponse } from 'next/server';
import { getUsersCollection, getAdmissionsCollection, getMealsCollection, getExpensesCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { handleApiError, ApiError } from '@/lib/errors';

/**
 * GET /api/admin/stats
 * Returns high-level system statistics (Admin only)
 */
export async function GET() {
    try {
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized access.', 403);
        }

        const usersCol = await getUsersCollection();
        const admissionsCol = await getAdmissionsCollection();
        const mealsCol = await getMealsCollection();
        const expensesCol = await getExpensesCollection();

        // 📊 Fetch Stats in parallel
        const [
            totalStudents,
            totalAdmins,
            pendingAdmissions,
            totalActiveUsers
        ] = await Promise.all([
            usersCol.countDocuments({ role: 'student' }),
            usersCol.countDocuments({ role: { $in: ['admin', 'super_admin'] } }),
            admissionsCol.countDocuments({ status: 'pending' }),
            usersCol.countDocuments({ status: 'active' })
        ]);

        // Monthly Expenses
        const now = new Date();
        const startOfMonth = new Date(now.getUTCFullYear(), now.getUTCMonth(), 1);
        const currentMonth = now.getUTCMonth() + 1;
        const currentYear = now.getUTCFullYear();
        const lastDay = new Date(currentYear, currentMonth, 0).getDate();
        const baselinePerPerson = lastDay * 2.5;

        const [monthlyExpenses, totalMonthlyMealsAgg] = await Promise.all([
            expensesCol.aggregate([
                { $match: { date: { $gte: startOfMonth.toISOString() } } },
                { $group: { _id: null, total: { $sum: "$amount" } } }
            ]).toArray(),
            usersCol.aggregate([
                { $match: { role: 'student' } },
                {
                    $lookup: {
                        from: 'meals',
                        let: { uid: '$_id', uroll: '$roll', uname: '$name' },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ['$month', currentMonth] },
                                            { $eq: ['$year', currentYear] },
                                            {
                                                $or: [
                                                    { $eq: ['$studentId', { $toString: '$$uid' }] },
                                                    { $eq: ['$studentId', '$$uid'] }
                                                ]
                                            }
                                        ]
                                    }
                                }
                            }
                        ],
                        as: 'm'
                    }
                },
                {
                    $project: {
                        total: {
                            $add: [
                                baselinePerPerson,
                                { $sum: { $map: { input: '$m', as: 'rec', in: { $subtract: [{ $toDouble: '$$rec.total' }, 2.5] } } } }
                            ]
                        }
                    }
                },
                { $group: { _id: null, grandTotal: { $sum: '$total' } } }
            ]).toArray()
        ]);

        return NextResponse.json({
            success: true,
            stats: {
                students: totalStudents,
                admins: totalAdmins,
                pending: pendingAdmissions,
                active: totalActiveUsers,
                monthlyExpense: monthlyExpenses[0]?.total || 0,
                totalMeals: totalMonthlyMealsAgg[0]?.grandTotal || 0
            }
        });

    } catch (error) {
        return handleApiError(error);
    }
}
