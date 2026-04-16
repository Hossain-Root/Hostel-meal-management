import { getSession } from '@/lib/auth';
import Link from 'next/link';
import LogoutButton from './LogoutButton';

export default async function Navbar() {
    const session = await getSession();

    // User role determines which links should be visible
    const isAdmin = session?.role === 'admin' || session?.role === 'super_admin';
    const isAuthenticated = !!session;

    return (
        <nav className="sticky top-0 z-50 w-full glass-card border-b border-white/5 py-4 px-6 md:px-10 bg-slate-950/50 backdrop-blur-xl">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                {/* Logo Section */}
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:rotate-6 transition-transform duration-300">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                    </div>
                    <span className="text-xl font-black text-white tracking-tight">
                        Hostel<span className="text-blue-600">Meal</span>
                    </span>
                </Link>

                {/* Desktop Navigation Links */}
                <div className="hidden md:flex items-center gap-1 bg-white/5 p-1 rounded-2xl border border-white/10">
                    <Link href="/" className="px-5 py-2 text-sm font-bold text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all">Home</Link>

                    {!isAuthenticated && (
                        <>
                            <Link href="/admission" className="px-5 py-2 text-sm font-bold text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all">Admission</Link>
                            <Link href="/login" className="px-5 py-2 text-sm font-bold text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all">Student Login</Link>
                            <Link href="/admin/login" className="px-5 py-2 text-sm font-bold text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all">Admin</Link>
                        </>
                    )}

                    {isAuthenticated && (
                        <Link href="/dashboard" className="px-5 py-2 text-sm font-bold text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all">Dashboard</Link>
                    )}
                </div>

                {/* User Status / Logout Section */}
                <div className="flex items-center gap-3">
                    {isAuthenticated ? (
                        <div className="flex items-center gap-2">
                            <Link href="/dashboard" className="hidden sm:flex flex-col items-end mr-2">
                                <span className="text-[10px] uppercase font-black tracking-widest text-gray-400 leading-none">Status</span>
                                <span className="text-sm font-bold text-blue-600 capitalize">{session.role.replace('_', ' ')}</span>
                            </Link>

                            {/* Standard Logout Button in Navbar */}
                            <LogoutButton />

                            <Link href="/dashboard" className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                            </Link>
                        </div>
                    ) : (
                        <Link
                            href="/admission"
                            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-6 py-3 rounded-2xl shadow-lg shadow-blue-500/25 active:scale-[0.98] transition-all"
                        >
                            Apply Admission
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
