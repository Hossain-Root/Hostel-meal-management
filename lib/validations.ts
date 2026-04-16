import { z } from 'zod';

/**
 * 🔐 Authentication Validation Schemas
 */
export const LoginSchema = z.object({
    identifier: z.string().min(3, "Name or email must be at least 3 characters."),
    roll: z.string().optional(), // Added for unique identification
    session: z.string().optional(), // Added for session-specific identification
    password: z.string().min(6, "Password must be at least 6 characters."),
});

/**
 * 👨‍🎓 Student Admission Schema
 */
export const AdmissionSchema = z.object({
    name: z.string().min(2, "Full name must be at least 2 characters."),
    roll: z.string().min(3, "Roll number must be at least 3 characters."),
    session: z.string().min(4, "Session is required (e.g., 2023-24)."),
    email: z.string().email("Invalid email address."),
    password: z.string().min(6, "Password must be at least 6 characters."),
    mobile: z.string().regex(/^01[3-9]\d{8}$/, "Invalid Bangladeshi mobile number."),
    room: z.string().min(1, "Room number is required."),
    photo: z.string().url("Invalid photo URL.").optional().or(z.literal('')),
});

/**
 * 💸 Expense Validation Schema
 */
export const ExpenseSchema = z.object({
    date: z.string().refine((val) => !isNaN(Date.parse(val)), "Invalid date format."),
    description: z.string().min(5, "Description must be at least 5 characters."),
    amount: z.number().positive("Amount must be a positive number."),
});

/**
 * 🛌 Meal Request Validation Schema
 */
export const MealRequestSchema = z.object({
    fromDate: z.string().refine((val) => !isNaN(Date.parse(val)), "Invalid from date."),
    toDate: z.string().refine((val) => !isNaN(Date.parse(val)), "Invalid to date."),
    reason: z.string().min(5, "Reason must be at least 5 characters."),
});

/**
 * 🏢 Hostel Closure Schema
 */
export const HostelClosureSchema = z.object({
    fromDate: z.string().refine((val) => !isNaN(Date.parse(val)), "Invalid from date."),
    toDate: z.string().refine((val) => !isNaN(Date.parse(val)), "Invalid to date."),
});
