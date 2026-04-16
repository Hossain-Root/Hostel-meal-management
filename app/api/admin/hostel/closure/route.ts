import { NextResponse } from 'next/server';
import { getMealsCollection, getUsersCollection, getHostelClosuresCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { ObjectId } from 'mongodb';
import { handleApiError, ApiError } from '@/lib/errors';
import { HostelClosureSchema } from '@/lib/validations';

/**
 * POST /api/admin/hostel/closure
 * Bulk action to turn off ALL active student meals for a date range.
 */
export async function POST(req: Request) {
    try {
        const session = await getSession();

        // 🛡️ Security Guard: Admin only
        if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
            throw new ApiError('Forbidden: Admin access only.', 403);
        }

        const rawBody = await req.json();
        const { fromDate, toDate } = HostelClosureSchema.parse(rawBody);
        
        console.log(`[Hostel Closure] Action triggered from ${fromDate} to ${toDate}`);

        const usersCol = await getUsersCollection();
        const mealsCol = await getMealsCollection();
        const closuresCol = await getHostelClosuresCollection();

        // 0. Save Closure Metadata for newly admitted students to inherit
        await closuresCol.updateOne(
            { fromDate, toDate },
            { 
                $set: { 
                    fromDate, 
                    toDate, 
                    createdAt: new Date(), 
                    createdBy: session.id 
                } 
            },
            { upsert: true }
        );

        // 1. Get all active students
        const students = await usersCol.find({ role: 'student', status: 'active' }).toArray();
        console.log(`[Hostel Closure] Found ${students.length} active students.`);
        
        if (students.length === 0) {
            throw new ApiError('No active students found in the system.', 404);
        }

        // 2. Generate date range correctly (ignoring timezones for discrete dates)
        const dates: string[] = [];
        let curr = new Date(fromDate);
        const endDay = new Date(toDate);
        
        // Ensure we handle the comparison correctly
        while (curr <= endDay) {
            dates.push(curr.toISOString().split('T')[0]);
            curr.setUTCDate(curr.getUTCDate() + 1);
        }
        
        console.log(`[Hostel Closure] Targeted dates:`, dates);

        // 3. Prepare and Execute: Clear existing records first to avoid duplicates
        // This is important because students might have records with Roll instead of ID
        const studentIdentifiers = students.map(s => ([s._id?.toString(), s.roll])).flat().filter(Boolean);
        
        console.log(`[Hostel Closure] Purging potentially conflicting records for ${students.length} students...`);
        await mealsCol.deleteMany({
            date: { $in: dates },
            $or: [
                { studentId: { $in: studentIdentifiers } },
                { studentRoll: { $in: studentIdentifiers } }
            ]
        });

        // 4. Prepare bulkWrite operations
        const bulkOps: any[] = [];

        for (const dateStr of dates) {
            const dateObj = new Date(dateStr);
            const month = dateObj.getUTCMonth() + 1;
            const year = dateObj.getUTCFullYear();

            for (const student of students) {
                bulkOps.push({
                    updateOne: {
                        filter: {
                            studentId: student._id?.toString(),
                            date: dateStr
                        },
                        update: {
                            $set: {
                                breakfast: 0,
                                lunch: 0,
                                dinner: 0,
                                total: 0,
                                month,
                                year,
                                studentId: student._id?.toString(),
                                studentRole: student.role,
                                studentName: student.name,
                                studentRoll: student.roll,
                                isBulkClosure: true,
                                updatedAt: new Date()
                            }
                        },
                        upsert: true
                    }
                });
            }
        }

        console.log(`[Hostel Closure] Executing ${bulkOps.length} bulk operations...`);
        const result = await mealsCol.bulkWrite(bulkOps);

        return NextResponse.json({
            success: true,
            message: `Hostel shutdown authorized. ${students.length} residents affected over ${dates.length} days.`,
            affectedRecords: (result.upsertedCount || 0) + (result.modifiedCount || 0)
        });

    } catch (error: any) {
        console.error('[Hostel Closure ERROR]:', error);
        return NextResponse.json({ 
            success: false, 
            error: error.message || 'System override failed.',
            details: error instanceof Error ? error.stack : undefined
        }, { status: 500 });
    }
}
