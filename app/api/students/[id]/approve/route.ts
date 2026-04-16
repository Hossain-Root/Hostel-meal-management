import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getUsersCollection } from '@/lib/db';
import { hashPassword, getSession } from '@/lib/auth';

/**
 * PATCH /api/students/[id]/approve
 * Endpoint for admins to approve a student's admission.
 */
export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getSession();

        // Role check: Only admin or super_admin
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            return NextResponse.json(
                { success: false, error: 'Forbidden: Unauthorized access.' },
                { status: 403 }
            );
        }

        const { id } = await params;

        if (!id || !ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, error: 'Invalid Student ID.' },
                { status: 400 }
            );
        }

        const usersCol = await getUsersCollection();

        // Find student
        const student = await usersCol.findOne({ _id: new ObjectId(id) });
        if (!student) {
            return NextResponse.json(
                { success: false, error: 'Student not found.' },
                { status: 404 }
            );
        }

        if (student.status === 'active') {
            return NextResponse.json(
                { success: false, error: 'Student is already approved.' },
                { status: 400 }
            );
        }

        // --- 1. Generate random temporary password ---
        const tempPassword = Math.random().toString(36).slice(-8); // 8 chars random
        const hashedPassword = await hashPassword(tempPassword);

        // --- 2. Update status and set password ---
        await usersCol.updateOne(
            { _id: new ObjectId(id) },
            {
                $set: {
                    status: 'active',
                    password: hashedPassword,
                    updatedAt: new Date()
                }
            }
        );

        return NextResponse.json({
            success: true,
            message: 'Student approved successfully.',
            temporaryPassword: tempPassword,
            note: 'Please share this temporary password with the student. They should change it after first login.'
        });

    } catch (error: any) {
        console.error('Approval Error:', error);
        return NextResponse.json(
            { success: false, error: 'Approval failed.', details: error.message },
            { status: 500 }
        );
    }
}
