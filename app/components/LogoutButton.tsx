'use client';

/**
 * 🚪 LogoutButton Component (Client-Side)
 * Handles session termination and redirects to home with a full page reload.
 */
export default function LogoutButton() {
    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            // Forcing a full window reload ensures that all Server Components (like Navbar) 
            // re-fetch the session state and correctly display public links again.
            window.location.href = '/';
        } catch (err) {
            console.error('Logout failed:', err);
        }
    };

    return (
        <button
            onClick={handleLogout}
            className="px-4 py-2 text-xs font-black uppercase tracking-widest text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all border border-transparent hover:border-red-100 dark:hover:border-red-900/30"
        >
            Logout
        </button>
    );
}
