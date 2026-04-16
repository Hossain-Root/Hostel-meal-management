import { NextResponse } from 'next/server';
import { getExpensesCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { ObjectId } from 'mongodb';
import { handleApiError, ApiError } from '@/lib/errors';
import { ExpenseSchema } from '@/lib/validations';

/**
 * PATCH /api/expenses/[id]
 * Updates an existing expense entry.
 */
export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await getSession();

        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized: Admin access required.', 401);
        }

        if (!id || !ObjectId.isValid(id)) {
            throw new ApiError('Invalid transaction ID.', 400);
        }

        const rawBody = await req.json();
        const data = ExpenseSchema.parse({
            ...rawBody,
            amount: parseFloat(rawBody.amount)
        });

        const expensesCol = await getExpensesCollection();
        const expenseDate = new Date(data.date);
        
        const updates = {
            date: expenseDate.toISOString(),
            description: data.description,
            amount: data.amount,
            month: expenseDate.getUTCMonth() + 1,
            year: expenseDate.getUTCFullYear(),
            updatedAt: new Date().toISOString()
        };

        const result = await expensesCol.updateOne(
            { _id: new ObjectId(id) },
            { $set: updates }
        );

        if (result.matchedCount === 0) {
            throw new ApiError('Transaction not found.', 404);
        }

        return NextResponse.json({ success: true, message: 'Transaction updated successfully.' });

    } catch (error: any) {
        return handleApiError(error);
    }
}

/**
 * DELETE /api/expenses/[id]
 * Removes an expense entry from the records.
 */
export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await getSession();

        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized: Admin access required.', 401);
        }

        if (!id || !ObjectId.isValid(id)) {
            throw new ApiError('Invalid transaction ID.', 400);
        }

        const expensesCol = await getExpensesCollection();
        const result = await expensesCol.deleteOne({ _id: new ObjectId(id) });

        if (result.deletedCount === 0) {
            throw new ApiError('Transaction not found.', 404);
        }

        return NextResponse.json({ success: true, message: 'Transaction deleted successfully.' });

    } catch (error: any) {
        return handleApiError(error);
    }
}
