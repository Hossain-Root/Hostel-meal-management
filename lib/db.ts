import { getDB } from './mongodb';
import { User, Meal, Expense, MealRequest } from '@/types';

/**
 * Accessor for the users collection
 */
export async function getUsersCollection() {
    const db = await getDB();
    return db.collection<User>('users');
}

/**
 * Accessor for the meals collection
 */
export async function getMealsCollection() {
    const db = await getDB();
    return db.collection<Meal>('meals');
}

/**
 * Accessor for the expenses collection
 */
export async function getExpensesCollection() {
    const db = await getDB();
    return db.collection<Expense>('expenses');
}

/**
 * Accessor for the meal requests collection
 */
export async function getMealRequestsCollection() {
    const db = await getDB();
    return db.collection<MealRequest>('meal_requests');
}
/**
 * Accessor for the admissions collection
 */
export async function getAdmissionsCollection() {
    const db = await getDB();
    return db.collection('admissions');
}
/**
 * Accessor for the milloff collection
 */
export async function getMillOffCollection() {
    const db = await getDB();
    return db.collection('milloff');
}

/**
 * Accessor for the settings collection
 */
export async function getSettingsCollection() {
    const db = await getDB();
    return db.collection('settings');
}
/**
 * Accessor for the hostel_closures collection
 */
export async function getHostelClosuresCollection() {
    const db = await getDB();
    return db.collection('hostel_closures');
}
