'use client';

import { usePathname } from 'next/navigation';
import React from 'react';

interface NavVisibilityWrapperProps {
    children: React.ReactNode;
}

export default function NavVisibilityWrapper({ children }: NavVisibilityWrapperProps) {
    const pathname = usePathname();
    const isDashboard = pathname.startsWith('/dashboard');

    if (isDashboard) {
        return null; // Don't render Navbar if we are in the dashboard
    }

    return <>{children}</>;
}
