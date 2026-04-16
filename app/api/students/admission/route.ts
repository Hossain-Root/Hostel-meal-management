import { NextResponse } from 'next/server';
import { getUsersCollection } from '@/lib/db';
import { User } from '@/types';
import { AdmissionSchema } from '@/lib/validations';
import { handleApiError, ApiError } from '@/lib/errors';

/**
 * POST /api/students/admission
 * Public endpoint for students to apply for admission with Zod validation.
 */
export async function POST(req: Request) {
    try {
        console.log("Admission request received");
        const rawBody = await req.json();
        const data = AdmissionSchema.parse(rawBody);

        const admissionsCol = await (await import('@/lib/db')).getAdmissionsCollection();
        const usersCol = await getUsersCollection();
        const { hashPassword } = await import('@/lib/auth');

        // 1. Uniqueness check against both users and pending admissions
        // Rule: Email is globally unique. (Name + Session + Roll) must be a unique combination.
        const duplicateCriteria = {
            $or: [
                { email: data.email },
                { 
                    name: { $regex: new RegExp(`^${data.name}$`, 'i') }, 
                    session: data.session, 
                    roll: data.roll 
                }
            ]
        };

        const [existingInUsers, existingInAdmissions] = await Promise.all([
            usersCol.findOne(duplicateCriteria),
            admissionsCol.findOne(duplicateCriteria)
        ]);

        if (existingInUsers || existingInAdmissions) {
            const conflict = (existingInUsers || existingInAdmissions);
            const msg = conflict?.email === data.email 
                ? 'Email address is already registered.' 
                : 'A student with this Name, Roll, and Session already exists.';
            throw new ApiError(msg, 409);
        }

        // 2. Hash the student's chosen password
        const hashedPassword = await hashPassword(data.password);

        // 3. Prepare admission record
        const admissionRequest = {
            ...data,
            password: hashedPassword, // Store hashed password
            status: 'pending',
            createdAt: new Date(),
        };

        const result = await admissionsCol.insertOne(admissionRequest);

        return NextResponse.json({
            success: true,
            message: 'Admission request submitted! Wait for admin approval.',
            applicationId: result.insertedId,
        }, { status: 201 });

    } catch (error: unknown) {
        return handleApiError(error);
    }
}
