import { NextResponse } from 'next/server';
import { getAdmissionsCollection, getUsersCollection } from '@/lib/db';
import { getSession, hashPassword } from '@/lib/auth';
import { handleApiError, ApiError } from '@/lib/errors';
import { ObjectId } from 'mongodb';

/**
 * DELETE /api/admin/admissions/[id]
 * Reject/Delete admission request (Admin only)
 */
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized access.', 403);
        }

        const admissionId = id;
        const admissionsCol = await getAdmissionsCollection();

        const result = await admissionsCol.deleteOne({ _id: new ObjectId(admissionId) });

        if (result.deletedCount === 0) {
            throw new ApiError('Admission request not found.', 404);
        }

        return NextResponse.json({ success: true, message: 'Admission request rejected.' });
    } catch (error) {
        return handleApiError(error);
    }
}

/**
 * POST /api/admin/admissions/[id]/approve
 * Approve admission and convert record to user (Admin only)
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized access.', 403);
        }

        const admissionId = id;
        const admissionsCol = await getAdmissionsCollection();
        const usersCol = await getUsersCollection();

        // 🔍 Fetch existing admission request
        const admission = await admissionsCol.findOne({ _id: new ObjectId(admissionId) });
        if (!admission) throw new ApiError('Admission request not found.', 404);

        // 🛡️ Final Check: Ensure student is not already in the main users list
        const existingUser = await usersCol.findOne({
            $or: [
                { email: admission.email },
                { name: admission.name, session: admission.session, roll: admission.roll }
            ]
        });
        if (existingUser) {
            throw new ApiError(
                existingUser.email === admission.email 
                    ? 'This email is already registered.' 
                    : 'A student with this Name, Roll, and Session is already registered.', 
                400
            );
        }

        const { _id, ...studentInfo } = admission;

        const newStudent: any = {
            ...studentInfo,
            role: 'student',
            status: 'active',
            approvedBy: session.id,
            approvedAt: new Date()
        };

        // 💾 Move data (Safe movement)
        const result = await usersCol.insertOne(newStudent);
        const newStudentId = result.insertedId.toString();

        await admissionsCol.deleteOne({ _id: new ObjectId(admissionId) });

        // 🏫 Apply existing Hostel Closures to the new student
        const { getHostelClosuresCollection, getMealsCollection: getMeals } = await import('@/lib/db');
        const closuresCol = await getHostelClosuresCollection();
        const mealsCol = await getMeals();

        // Get all closures recorded from now onwards (and ongoing ones)
        const activeClosures = await closuresCol.find({}).toArray();

        if (activeClosures.length > 0) {
            console.log(`[Admission] Applying ${activeClosures.length} closures to new student ${newStudent.name}`);
            const bulkOps: any[] = [];

            for (const closure of activeClosures) {
                let curr = new Date(closure.fromDate);
                const end = new Date(closure.toDate);

                while (curr <= end) {
                    const dateStr = curr.toISOString().split('T')[0];
                    bulkOps.push({
                        updateOne: {
                            filter: { studentId: newStudentId, date: dateStr },
                            update: {
                                $set: {
                                    breakfast: 0,
                                    lunch: 0,
                                    dinner: 0,
                                    total: 0,
                                    month: curr.getUTCMonth() + 1,
                                    year: curr.getUTCFullYear(),
                                    studentId: newStudentId,
                                    studentRole: newStudent.role,
                                    studentName: newStudent.name,
                                    studentRoll: newStudent.roll,
                                    isBulkClosure: true,
                                    updatedAt: new Date()
                                }
                            },
                            upsert: true
                        }
                    });
                    curr.setUTCDate(curr.getUTCDate() + 1);
                }
            }

            if (bulkOps.length > 0) {
                await mealsCol.bulkWrite(bulkOps);
            }
        }

        return NextResponse.json({
            success: true,
            message: 'Admission approved! Student can now login.'
        });

    } catch (error) {
        return handleApiError(error);
    }
}

/**
 * PATCH /api/admin/admissions/[id]
 * Update admission request details (Admin only)
 */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized access.', 403);
        }

        const admissionId = id;
        const updates = await req.json();
        const admissionsCol = await getAdmissionsCollection();
        const usersCol = await getUsersCollection();

        // 🔍 Fetch existing admission request
        const admission = await admissionsCol.findOne({ _id: new ObjectId(admissionId) });
        if (!admission) throw new ApiError('Admission request not found.', 404);

        // 🛡️ If roll or email is updated, check for uniqueness
        if (updates.roll && updates.roll !== admission.roll) {
            const rollExists = await Promise.all([
                usersCol.findOne({ roll: updates.roll }),
                admissionsCol.findOne({ roll: updates.roll, _id: { $ne: new ObjectId(admissionId) } })
            ]);
            if (rollExists[0] || rollExists[1]) throw new ApiError('Roll number already exists.', 409);
        }

        if (updates.email && updates.email !== admission.email) {
            const emailExists = await Promise.all([
                usersCol.findOne({ email: updates.email }),
                admissionsCol.findOne({ email: updates.email, _id: { $ne: new ObjectId(admissionId) } })
            ]);
            if (emailExists[0] || emailExists[1]) throw new ApiError('Email address already exists.', 409);
        }

        // Remove sensitive fields if they exist in updates
        delete updates._id;
        delete updates.password;

        const result = await admissionsCol.updateOne(
            { _id: new ObjectId(admissionId) },
            { $set: updates }
        );

        if (result.matchedCount === 0) throw new ApiError('Failed to update.', 404);

        return NextResponse.json({ success: true, message: 'Admission details updated.' });

    } catch (error) {
        return handleApiError(error);
    }
}
