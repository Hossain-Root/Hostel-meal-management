import { NextResponse } from 'next/server';
import { getExpensesCollection, getMealsCollection, getSettingsCollection, getUsersCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';

/**
 * GET /api/reports/monthly?month=MM&year=YYYY
 * Generates a comprehensive monthly report including total expenses, 
 * total meals, per meal cost, and individual student billing.
 */
export async function GET(req: Request) {
    try {
        const session = await getSession();

        // 🛡️ Security: Authentication required
        if (!session) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const month = parseInt(searchParams.get('month') || '');
        const year = parseInt(searchParams.get('year') || '');

        if (isNaN(month) || isNaN(year)) {
            return NextResponse.json(
                { success: false, error: 'Invalid month or year parameters.' },
                { status: 400 }
            );
        }

        const usersCol = await getUsersCollection();
        const expensesCol = await getExpensesCollection();
        const mealsCol = await getMealsCollection();
        const settingsCol = await getSettingsCollection();

        // 1. Calculate Total Expenses for the month
        const expenseData = await expensesCol.aggregate([
            { $match: { month, year } },
            { $group: { _id: null, totalAmount: { $sum: '$amount' } } }
        ]).toArray();

        const totalExpense = expenseData[0]?.totalAmount || 0;

        // 2. Fetch Manual Per Meal Cost if exists
        const config = await settingsCol.findOne({ key: 'config' });
        const manualPerMealCost = config?.perMealCost || 0;

        // 3. Calculate Total Meals and Student-wise Aggregation
        const lastDay = new Date(year, month, 0).getDate();
        const baselinePerPerson = lastDay * 2.5;

        const studentMealData = await usersCol.aggregate([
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
                                        { $eq: ['$month', month] },
                                        { $eq: ['$year', year] },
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
                    _id: 1,
                    name: 1,
                    roll: 1,
                    room: 1,
                    totalMeal: {
                        $add: [
                            baselinePerPerson,
                            { $sum: { $map: { input: '$m', as: 'rec', in: { $subtract: [{ $toDouble: '$$rec.total' }, 2.5] } } } }
                        ]
                    }
                }
            },
            { $sort: { roll: 1 } }
        ]).toArray();

        const totalMeal = studentMealData.reduce((acc, curr) => acc + curr.totalMeal, 0);

        // 4. Compute Per Meal Cost
        // If manual cost is set (must be a positive number), use it. Otherwise, calculate from expenses.
        let perMealCost = parseFloat(manualPerMealCost.toString()) || 0;
        
        if (perMealCost <= 0) {
            perMealCost = totalMeal > 0 ? totalExpense / totalMeal : 0;
            console.log(`[Report API] No manual cost set or cost is zero. Calculated cost: ${perMealCost}`);
        }

        // 4. Calculate Final Billing per student
        const studentBills = studentMealData.map(student => ({
            ...student,
            studentBill: parseFloat((student.totalMeal * perMealCost).toFixed(2))
        }));

        return NextResponse.json({
            success: true,
            report: {
                month,
                year,
                totalExpense,
                totalMeal,
                perMealCost: parseFloat(perMealCost.toFixed(4)),
                studentCount: studentBills.length
            },
            data: studentBills
        });

    } catch (error: any) {
        console.error('Monthly Report Error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to generate monthly report.', details: error.message },
            { status: 500 }
        );
    }
}
