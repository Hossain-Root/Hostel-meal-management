import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

/**
 * Custom Error Class for API Failures
 */
export class ApiError extends Error {
    constructor(
        public message: string,
        public statusCode: number = 400,
        public details?: any
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

/**
 * Unified API Error Handler
 * Standardizes the response format for all errors in the system.
 */
export function handleApiError(error: unknown) {
    console.error('🛑 API Error:', error);

    // 1. Check for Zod Validation Errors
    if (error instanceof ZodError) {
        return NextResponse.json(
            {
                success: false,
                error: 'Validation failed.',
                details: error.flatten().fieldErrors,
            },
            { status: 422 }
        );
    }

    // 2. Check for Custom ApiErrors
    if (error instanceof ApiError) {
        return NextResponse.json(
            { success: false, error: error.message, details: error.details },
            { status: error.statusCode }
        );
    }

    // 3. Unexpected System Errors
    const message = error instanceof Error ? error.message : 'An unexpected error occurred.';
    return NextResponse.json(
        { success: false, error: message },
        { status: 500 }
    );
}
