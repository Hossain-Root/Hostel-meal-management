import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import DashboardClient from './DashboardClient';

/**
 * Dashboard Page (Server Component)
 * Validates session and role, then renders the client-side dashboard with role data.
 */
export default async function DashboardPage() {
    const session = await getSession();

    if (!session) {
        redirect('/login');
    }

    // Provide initial role info to client
    return <DashboardClient userRole={session.role} userId={session.id} />;
}
