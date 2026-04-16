import { NextResponse } from 'next/server';
import { getUsersCollection } from '@/lib/db';
import { getSession, hashPassword } from '@/lib/auth';
import { handleApiError, ApiError } from '@/lib/errors';
import { ObjectId } from 'mongodb';

/**
 * PATCH /api/admin/users/[id]
 * Update a user's details (Admin only)
 */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized access.', 403);
        }

        const userId = id;
        const updates = await req.json();

        // 🛡️ Prevent privilege escalation or illegal role changes if needed
        // but for now, admin has full power as requested.

        const usersCol = await getUsersCollection();

        // Hash password if it's being updated
        if (updates.password) {
            updates.password = await hashPassword(updates.password);
        }

        const { _id, ...updateData } = updates;

        const result = await usersCol.updateOne(
            { _id: new ObjectId(userId) },
            { $set: updateData }
        );

        if (result.matchedCount === 0) {
            throw new ApiError('User not found.', 404);
        }

        return NextResponse.json({ success: true, message: 'User updated successfully.' });
    } catch (error) {
        return handleApiError(error);
    }
}

/**
 * DELETE /api/admin/users/[id]
 * Removes a user from the system (Admin only)
 */
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized access.', 403);
        }

        const userId = id;
        const usersCol = await getUsersCollection();

        // Check if user exists
        const user = await usersCol.findOne({ _id: new ObjectId(userId) });
        if (!user) throw new ApiError('User not found.', 404);

        // Prevent deleting yourself (self-protection)
        if (user._id?.toString() === session.id) {
            throw new ApiError('You cannot delete your own account.', 400);
        }

        await usersCol.deleteOne({ _id: new ObjectId(userId) });

        return NextResponse.json({ success: true, message: 'User deleted successfully.' });
    } catch (error) {
        return handleApiError(error);
    }
}
