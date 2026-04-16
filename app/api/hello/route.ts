import { NextResponse } from 'next/server';
import { getDB } from '@/lib/mongodb';
import { getUsersCollection, getMealsCollection, getMealRequestsCollection } from '@/lib/db';
import { getSession } from '@/lib/auth';

/**
 * Enhanced API Route showing collection access and database status
 */
export async function GET() {
    try {
        const db = await getDB();
        const session = await getSession(); // Get the current user session

        // Check if initialization has been performed (by checking if users collection exists)
        const collections = await db.listCollections().toArray();
        const isInitialized = collections.some(col => col.name === 'users');

        let userCount = 0;
        let mealCount = 0;
        let pendingAdmissions = 0;
        let pendingMealRequests = 0;
        let currentUser = null;

        if (isInitialized) {
            const usersCol = await getUsersCollection();
            const mealsCol = await getMealsCollection();
            const mealReqCol = await getMealRequestsCollection();

            userCount = await usersCol.countDocuments();
            mealCount = await mealsCol.countDocuments();

            // Count pending students for admins
            if (session && (session.role === 'admin' || session.role === 'super_admin')) {
                pendingAdmissions = await usersCol.countDocuments({ role: 'student', status: 'pending' });
                pendingMealRequests = await mealReqCol.countDocuments({ status: 'pending' });
            }

            if (session) {
                // Find existing user details if session exists
                const user = await usersCol.findOne({ email: session.email });
                if (user) {
                    currentUser = {
                        id: user._id,
                        name: user.name,
                        role: user.role,
                        email: user.email,
                    };
                }
            }
        }

        return NextResponse.json({
            message: 'Hostel Meal System API - Ready',
            session: session ? {
                isAuthenticated: true,
                user: currentUser
            } : { isAuthenticated: false },
            database: {
                status: 'Connected',
                isInitialized,
                userCount,
                mealCount,
                pendingAdmissions,
                pendingMealRequests,
                collectionsFound: collections.length,
            },
            hint: !isInitialized
                ? 'Hit /api/setup to create collections'
                : (session
                    ? (session.role === 'student' ? 'Welcome Student!' : `Pending: ${pendingAdmissions} admissions, ${pendingMealRequests} meal off requests.`)
                    : 'Apply for admission at /api/students/admission'),
            timestamp: new Date().toISOString()
        });
    } catch (error: any) {
        console.error('API Error:', error);
        return NextResponse.json(
            { error: 'Failed to access database', details: error.message },
            { status: 500 }
        );
    }
}
