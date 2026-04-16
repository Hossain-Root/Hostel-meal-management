import { NextResponse } from 'next/server';
import { getSettingsCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { handleApiError, ApiError } from '@/lib/errors';

/**
 * GET /api/admin/settings
 * POST /api/admin/settings
 */
export async function GET() {
    try {
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized access.', 403);
        }

        const settingsCol = await getSettingsCollection();
        const settings = await settingsCol.findOne({ key: 'config' });

        return NextResponse.json({ 
            success: true, 
            settings: settings || { perMealCost: 0 } 
        });
    } catch (error) {
        return handleApiError(error);
    }
}

export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Unauthorized access.', 403);
        }

        const body = await req.json();
        const settingsCol = await getSettingsCollection();

        // Validate that perMealCost is a valid number provided in the body
        if (body.perMealCost === undefined || isNaN(parseFloat(body.perMealCost))) {
            return NextResponse.json({ success: false, error: 'Invalid per meal cost provided.' }, { status: 400 });
        }

        const cost = parseFloat(body.perMealCost);

        await settingsCol.updateOne(
            { key: 'config' },
            { $set: { perMealCost: cost, updatedAt: new Date() } },
            { upsert: true }
        );

        return NextResponse.json({ success: true, message: 'Settings updated successfully.' });
    } catch (error) {
        return handleApiError(error);
    }
}
