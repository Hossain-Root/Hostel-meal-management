import { NextResponse } from 'next/server';
import { getUsersCollection } from '@/lib/db';
import { verifyPassword, login } from '@/lib/auth';
import { LoginSchema } from '@/lib/validations';
import { handleApiError, ApiError } from '@/lib/errors';

/**
 * POST /api/auth/login
 * Handles user login with Zod validation and secure cookie setting.
 */
export async function POST(req: Request) {
    try {
        const rawBody = await req.json();
        const { identifier, roll, session, password } = LoginSchema.parse(rawBody);

        const usersCol = await getUsersCollection();
        const cleanedIdentifier = identifier.trim();
        const cleanedRoll = roll?.trim();
        const cleanedSession = session?.trim();

        // 1. Search in main users collection
        let user;
        if (cleanedRoll && cleanedSession) {
            // Priority: Strict match if both Roll and Session are provided (Best for multi-Hasan scenarios)
            user = await usersCol.findOne({
                $and: [
                    { roll: cleanedRoll },
                    { session: cleanedSession },
                    { $or: [
                        { name: { $regex: new RegExp(`^${cleanedIdentifier}$`, 'i') } },
                        { email: { $regex: new RegExp(`^${cleanedIdentifier}$`, 'i') } }
                    ]}
                ]
            });
        } else if (cleanedRoll) {
            // Matching by Name + Roll
            user = await usersCol.findOne({
                $and: [
                    { roll: cleanedRoll },
                    { $or: [
                        { name: { $regex: new RegExp(`^${cleanedIdentifier}$`, 'i') } },
                        { email: { $regex: new RegExp(`^${cleanedIdentifier}$`, 'i') } }
                    ]}
                ]
            });
        } else {
            // Legacy/Generic Search (used for admins or single-field login)
            user = await usersCol.findOne({
                $or: [
                    { roll: cleanedIdentifier },
                    { email: { $regex: new RegExp(`^${cleanedIdentifier}$`, 'i') } },
                    { name: { $regex: new RegExp(`^${cleanedIdentifier}$`, 'i') } }
                ],
            });
        }

        // 2. If not found, check if they have a pending admission request
        if (!user) {
            const admissionsCol = await (await import('@/lib/db')).getAdmissionsCollection();
            const pendingReq = await admissionsCol.findOne({
                $or: [
                    { roll: cleanedIdentifier },
                    { email: { $regex: new RegExp(`^${cleanedIdentifier}$`, 'i') } }
                ]
            });

            if (pendingReq) {
                throw new ApiError('Your admission request is still pending. Please wait for admin approval.', 403);
            }

            console.log(`Login failed for: ${cleanedIdentifier} - Identity not found in users or admissions`);
            throw new ApiError('Invalid Roll number, Email, or Password.', 401);
        }

        // 3. Status Enforcement: Active users only
        if (user.status !== 'active') {
            throw new ApiError('Your account is not active. Please contact the administrator.', 403);
        }

        // 4. Verify Password
        if (!user.password) {
            console.error(`User ${user.email} has no password set in database.`);
            throw new ApiError('Account configuration error. Please contact helper.', 401);
        }

        const isValidPassword = await verifyPassword(password, user.password as string);
        if (!isValidPassword) {
            console.log(`Login failed for: ${cleanedIdentifier} - Password mismatch`);
            throw new ApiError('Invalid Roll number, Email, or Password.', 401);
        }

        // 4. Create Session (Cookie managed in login helper)
        const sessionData = {
            id: user._id?.toString() as string,
            role: user.role,
            email: user.email,
            name: user.name,
            roll: user.roll
        };

        await login(sessionData);

        const { password: _, ...userInfo } = user;

        return NextResponse.json({
            success: true,
            message: 'Login successful',
            user: userInfo
        });

    } catch (error: unknown) {
        return handleApiError(error);
    }
}
