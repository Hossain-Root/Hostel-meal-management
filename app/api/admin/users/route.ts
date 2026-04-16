import { NextResponse } from 'next/server';
import { getUsersCollection, getAdmissionsCollection } from '@/lib/db';
import { getSession, hashPassword } from '@/lib/auth';
import { handleApiError, ApiError } from '@/lib/errors';
import { ObjectId } from 'mongodb';

/**
 * GET /api/admin/users
 * Returns all registered users (Admin only)
 */
export async function GET() {
    try {
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized access.', 403);
        }

        const usersCol = await getUsersCollection();
        const now = new Date();
        const currentMonth = now.getUTCMonth() + 1;
        const currentYear = now.getUTCFullYear();
        const lastDay = new Date(currentYear, currentMonth, 0).getDate();
        const totalPossibleMonthMeals = lastDay * 2.5;

        const users = await usersCol.aggregate([
            { $sort: { createdAt: -1 } },
            {
                $lookup: {
                    from: 'meals',
                    let: { userId: '$_id', userRoll: '$roll', userName: '$name' },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ['$month', currentMonth] },
                                        { $eq: ['$year', currentYear] },
                                        {
                                            $or: [
                                                { $eq: ['$studentId', { $toString: '$$userId' }] },
                                                { $eq: ['$studentId', '$$userId'] }
                                            ]
                                        }
                                    ]
                                }
                            }
                        }
                    ],
                    as: 'currentMonthRecords'
                }
            },
            {
                $addFields: {
                    currentMonthMeals: {
                        $cond: {
                            if: { $eq: ['$role', 'student'] },
                            then: {
                                $add: [
                                    totalPossibleMonthMeals,
                                    {
                                        $sum: {
                                            $map: {
                                                input: '$currentMonthRecords',
                                                as: 'r',
                                                in: { $subtract: [{ $toDouble: '$$r.total' }, 2.5] }
                                            }
                                        }
                                    }
                                ]
                            },
                            else: 0
                        }
                    }
                }
            },
            {
                $project: {
                    currentMonthRecords: 0,
                    password: 0
                }
            }
        ]).toArray();

        return NextResponse.json({ success: true, users });
    } catch (error) {
        return handleApiError(error);
    }
}
