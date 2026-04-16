import { NextResponse } from 'next/server';
import { getExpensesCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { Expense } from '@/types';
import { ExpenseSchema } from '@/lib/validations';
import { handleApiError, ApiError } from '@/lib/errors';

/**
 * POST /api/expenses
 * Create a new expense with Zod validation and administrative security.
 */
export async function POST(req: Request) {
    try {
        const session = await getSession();

        // 🛡️ Security: Restricted to admin and super_admin
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Forbidden: Admin access required.', 403);
        }

        const rawBody = await req.json();
        const data = ExpenseSchema.parse({
            ...rawBody,
            amount: parseFloat(rawBody.amount) // Pre-parse for Zod schema
        });

        const expenseDate = new Date(data.date);
        const month = expenseDate.getUTCMonth() + 1;
        const year = expenseDate.getUTCFullYear();

        const expensesCol = await getExpensesCollection();

        const newExpense: Expense = {
            date: expenseDate.toISOString(),
            description: data.description,
            amount: data.amount,
            month,
            year,
        };

        const result = await expensesCol.insertOne(newExpense);

        return NextResponse.json({
            success: true,
            message: 'Expense added successfully.',
            expenseId: result.insertedId,
            newExpense,
        }, { status: 201 });

    } catch (error: unknown) {
        return handleApiError(error);
    }
}

/**
 * GET /api/expenses
 * Lists recent expenses with authentication check.
 */
export async function GET() {
    try {
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized: Admin access required.', 401);
        }

        const expensesCol = await getExpensesCollection();
        const recentExpenses = await expensesCol
            .find()
            .sort({ date: -1 })
            .limit(100)
            .toArray();

        return NextResponse.json({
            success: true,
            data: recentExpenses,
        });
    } catch (error: any) {
        return handleApiError(error);
    }
}
