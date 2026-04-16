import { ObjectId } from 'mongodb';

/**
 * User Roles
 */
export type UserRole = 'super_admin' | 'admin' | 'student';

/**
 * User Status
 */
export type UserStatus = 'pending' | 'active';

/**
 * User Collection Schema
 */
export interface User {
    _id?: ObjectId | string;
    name: string;
    roll: string;
    room: string;
    email: string;
    mobile: string;
    parentMobile: string;
    photo?: string;
    role: UserRole;
    status: UserStatus;
    password?: string; // Hashed
    createdAt: Date | string;
}

/**
 * Meals Collection Schema
 */
export interface Meal {
    _id?: ObjectId | string;
    studentId: ObjectId | string;
    date: Date | string; // ISO format
    breakfast: number;
    lunch: number;
    dinner: number;
    total: number;
    month: number;
    year: number;
}

/**
 * Expenses Collection Schema
 */
export interface Expense {
    _id?: ObjectId | string;
    date: Date | string;
    description: string;
    amount: number;
    month: number;
    year: number;
}

/**
 * Meal Request Collection Schema
 */
export interface MealRequest {
    _id?: ObjectId | string;
    studentId: ObjectId | string;
    fromDate: Date | string;
    toDate: Date | string;
    reason: string;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: Date | string;
}

/**
 * Generic API Response
 */
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}
