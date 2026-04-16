import { NextResponse } from 'next/server';
import { getDB } from '@/lib/mongodb';

export async function GET() {
    try {
        const db = await getDB();

        console.log('🚀 Starting Database Initialization...');

        // --- 1. Users Collection ---
        const users = db.collection('users');
        await users.createIndex({ roll: 1 }, { unique: true });
        await users.createIndex({ email: 1 }, { unique: true });
        await users.createIndex({ mobile: 1 }, { unique: true });
        await users.createIndex({ role: 1 });
        await users.createIndex({ status: 1 });
        console.log('✅ Users indexes created');

        // --- 2. Meals Collection ---
        const meals = db.collection('meals');
        // Compound index for performance and avoiding duplicates (as requested)
        await meals.createIndex({ studentId: 1, date: 1 }, { unique: true });
        await meals.createIndex({ month: 1, year: 1 });
        console.log('✅ Meals indexes created (Compound Index: studentId + date)');

        // --- 3. Expenses Collection ---
        const expenses = db.collection('expenses');
        await expenses.createIndex({ date: 1 });
        await expenses.createIndex({ month: 1, year: 1 });
        console.log('✅ Expenses indexes created');

        // --- 4. Meal Requests Collection ---
        const mealRequests = db.collection('meal_requests');
        await mealRequests.createIndex({ studentId: 1 });
        await mealRequests.createIndex({ fromDate: 1, toDate: 1 });
        await mealRequests.createIndex({ status: 1 });
        console.log('✅ Meal Requests indexes created');

        return NextResponse.json({
            success: true,
            message: 'Database collections and indexes initialized successfully.',
            collections: ['users', 'meals', 'expenses', 'meal_requests'],
            indexesCreated: true
        });
    } catch (error: any) {
        console.error('❌ Database Initialization Error:', error);
        return NextResponse.json(
            { success: false, error: 'Database setup failed', details: error.message },
            { status: 500 }
        );
    }
}
