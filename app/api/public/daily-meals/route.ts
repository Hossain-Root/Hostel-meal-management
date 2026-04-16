import { NextResponse } from 'next/server';
import { getUsersCollection, getMealsCollection } from '@/lib/db';
import { handleApiError } from '@/lib/errors';

export async function GET() {
    try {
        const usersCol = await getUsersCollection();
        const mealsCol = await getMealsCollection();

        // Get all active students
        const students = await usersCol.find({ role: 'student', status: 'active' })
            .project({ name: 1, roll: 1, room: 1 })
            .toArray();

        // Get today's date string (YYYY-MM-DD)
        const today = new Date().toISOString().split('T')[0];

        // Get all meals for today
        const meals = await mealsCol.find({ date: today }).toArray();

        // Map meals to students
        const dailyMeals = students.map(student => {
            const meal = meals.find(m => m.studentId.toString() === student._id?.toString());
            return {
                _id: student._id,
                name: student.name,
                roll: student.roll,
                room: student.room,
                breakfast: meal ? meal.breakfast : 1, // Default 1 if not specified
                lunch: meal ? meal.lunch : 1,
                dinner: meal ? meal.dinner : 1,
            };
        });

        return NextResponse.json({
            success: true,
            date: today,
            meals: dailyMeals
        });
    } catch (error) {
        return handleApiError(error);
    }
}
