import { NextResponse } from 'next/server';
import { getUsersCollection } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

/**
 * GET /api/admin/seed
 * Seed the database with a super admin user for testing.
 * This should be removed or protected with an IP whitelist or unique key in production.
 */
export async function GET() {
    try {
        const usersCol = await getUsersCollection();

        // Check if super admin already exists
        const adminExists = await usersCol.findOne({ role: 'super_admin' });
        if (adminExists) {
            return NextResponse.json({ success: false, error: 'Super admin already exists' }, { status: 400 });
        }

        const hashedPassword = await hashPassword('admin123');

        const superAdmin = {
            name: 'Global Administrator',
            roll: 'SUPER_ADMIN',
            identifier: 'SUPER_ADMIN', // Used specifically for admin login lookup
            room: '000',
            email: 'admin@hostel-meal-system.com',
            mobile: '0000000000',
            parentMobile: '0000000000',
            role: 'super_admin' as const,
            status: 'active' as const,
            password: hashedPassword,
            createdAt: new Date(),
        };

        await usersCol.insertOne(superAdmin);

        return NextResponse.json({
            success: true,
            message: 'Super admin seeded successfully',
            credentials: {
                identifier: 'SUPER_ADMIN',
                password: 'admin123'
            }
        });

    } catch (error: any) {
        console.error('Seed Error:', error);
        return NextResponse.json(
            { success: false, error: 'Seed operation failed', details: error.message },
            { status: 500 }
        );
    }
}
