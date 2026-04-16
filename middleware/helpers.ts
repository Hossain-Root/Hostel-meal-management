import { NextRequest, NextResponse } from 'next/server';

/**
 * Custom middleware helpers can go here.
 * For example, a role-based access checker or logger.
 */

export const logger = (req: NextRequest) => {
    console.log(`[LOGGER] Request to: ${req.nextUrl.pathname}`);
    return NextResponse.next();
};

export const cors = (res: NextResponse) => {
    res.headers.set('Access-Control-Allow-Origin', '*');
    res.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
    res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return res;
};
