'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import AdminStats from './AdminStats';
import AdminUsers from './AdminUsers';
import AdminAdmissions from './AdminAdmissions';
import Sidebar from './Sidebar';
import StudentMealChart from './StudentMealChart';
import AdminMillOff from './AdminMillOff';
import AdminFinancials from './AdminFinancials';

interface DashboardClientProps {
    userRole: string;
    userId: string;
}

export default function DashboardClient({ userRole, userId }: DashboardClientProps) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState(userRole === 'student' ? 'summary' : 'stats');
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<any>(null);
    const [error, setError] = useState('');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Logout handler
    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        window.location.href = '/'; // Forces full reload to clear all states/caches
    };

    // Fetch initial data
    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const now = new Date();
            const month = now.getUTCMonth() + 1;
            const year = now.getUTCFullYear();

            const [helloResponse, reportResponse] = await Promise.all([
                fetch('/api/hello'),
                fetch(`/api/reports/monthly?month=${month}&year=${year}`)
            ]);

            const helloData = await helloResponse.json();
            const reportData = await reportResponse.json();

            setData({ system: helloData, reports: reportData });
        } catch (err) {
            setError('Failed to load dashboard data.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950">
            <span className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
        </div>
    );

    const studentReport = data?.reports?.data?.find((s: any) => s._id === userId);
    const perMealCost = data?.reports?.report?.perMealCost || 0;

    return (
        <div className="flex min-h-screen bg-slate-950 text-slate-50 font-sans">
            {/* Sidebar Section */}
            <div className={`fixed inset-y-0 left-0 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition-transform duration-300 ease-in-out z-50`}>
                <Sidebar
                    activeTab={activeTab}
                    setActiveTab={(tab) => {
                        setActiveTab(tab);
                        setIsSidebarOpen(false);
                    }}
                    handleLogout={handleLogout}
                    userRole={userRole}
                />
            </div>

            {/* Main Content Overlay for Mobile Sidebar */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Content Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Responsive Header */}
                <header className="h-16 flex items-center justify-between px-6 md:px-10 border-b border-white/5 bg-slate-950/50 backdrop-blur-xl">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="p-2 -ml-2 text-gray-400 hover:text-white md:hidden"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
                        </button>
                        <h2 className="text-sm font-black uppercase tracking-widest text-gray-500">
                            {activeTab.replace('_', ' ')}
                        </h2>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="hidden sm:flex flex-col items-end">
                            <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 leading-none">Status</span>
                            <span className="text-xs font-bold text-gray-400">Current Session Active</span>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-6 md:p-10 space-y-10">
                    <div>
                        {/* ROLE: STUDENT VIEW */}
                        {userRole === 'student' && (
                            <div className="space-y-12 animate-fade-in">
                                {activeTab === 'summary' && (
                                    <>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[2.5rem] text-white shadow-2xl shadow-blue-500/30 group relative overflow-hidden transition-all duration-500">
                                                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-700">
                                                    <svg className="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" /></svg>
                                                </div>
                                                <p className="text-white/60 text-[10px] font-black uppercase tracking-widest mb-1">Total Meals</p>
                                                <h2 className="text-5xl font-black">{studentReport?.totalMeal || 0}</h2>
                                            </div>
                                            <div className="glass-card p-8 rounded-[2.5rem] border border-white/5 shadow-xl bg-slate-900/50">
                                                <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Per Meal Cost</p>
                                                <h2 className="text-5xl font-black text-white">৳{perMealCost}</h2>
                                            </div>
                                            <div className="glass-card p-8 rounded-[2.5rem] border border-white/5 shadow-xl bg-slate-900/50 border-l-[6px] border-l-blue-600">
                                                <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1 text-blue-600">Total Bill</p>
                                                <h2 className="text-5xl font-black text-white">৳{studentReport?.studentBill || 0}</h2>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="flex items-center justify-between px-1">
                                                <h3 className="text-xl font-black">Community Billing</h3>
                                                <div className="px-3 py-1 bg-blue-600/10 border border-blue-500/20 rounded-full text-[10px] font-black uppercase text-blue-500">
                                                    Room {studentReport?.room || 'TBD'} Members
                                                </div>
                                            </div>
                                            <div className="glass-card rounded-[2.5rem] border border-white/5 shadow-2xl overflow-hidden bg-slate-900/50">
                                                <div className="overflow-x-auto">
                                                    <table className="w-full text-left">
                                                        <thead className="bg-white/5 text-slate-400 text-[10px] uppercase font-black tracking-widest border-b border-white/5">
                                                            <tr>
                                                                 <th className="px-8 py-6 uppercase tracking-widest">Resident</th>
                                                                 <th className="px-8 py-6 uppercase tracking-widest">Roll No</th>
                                                                 <th className="px-8 py-6 text-center uppercase tracking-widest">Meals</th>
                                                                 <th className="px-8 py-6 text-right uppercase tracking-widest">Bill Amt</th>
                                                             </tr>
                                                         </thead>
                                                         <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                                                             {data?.reports?.data?.filter((s: any) => s.room === studentReport?.room).map((student: any) => (
                                                                 <tr key={student._id} className={`hover:bg-gray-50/50 dark:hover:bg-white/5 transition-all group ${student._id === userId ? 'bg-blue-600/5' : ''}`}>
                                                                     <td className="px-8 py-6 font-bold text-white flex items-center gap-3">
                                                                        {student.name}
                                                                        {student._id === userId && <span className="px-2 py-0.5 bg-blue-500 text-[8px] rounded-full text-white uppercase font-black tracking-tighter">You</span>}
                                                                     </td>
                                                                     <td className="px-8 py-6 text-gray-400 font-mono text-xs">{student.roll}</td>
                                                                     <td className="px-8 py-6 text-center font-black text-gray-500 group-hover:text-blue-600 transition-colors">{student.totalMeal}</td>
                                                                     <td className="px-8 py-6 text-right font-black text-blue-600">৳{student.studentBill}</td>
                                                                 </tr>
                                                             ))}
                                                         </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}


                                {activeTab === 'meal_chart' && (
                                    <StudentMealChart userId={userId} />
                                )}
                            </div>
                        )}

                        {/* ROLE: ADMIN VIEW CONTENT */}
                        {(userRole === 'admin' || userRole === 'super_admin') && (
                            <div className="min-h-screen">
                                {activeTab === 'stats' && <AdminStats />}
                                {activeTab === 'users' && <AdminUsers />}
                                {activeTab === 'admissions' && <AdminAdmissions />}
                                {activeTab === 'expenses' && <AdminFinancials />}
                                {activeTab === 'mill_requests' && <AdminMillOff />}
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}
