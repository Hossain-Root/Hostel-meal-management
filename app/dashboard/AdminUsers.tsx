'use client';

import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

export default function AdminUsers() {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [editUser, setEditUser] = useState<any>(null);
    const [mealManageUser, setMealManageUser] = useState<any>(null);

    const fetchUsers = async () => {
        try {
            const res = await fetch('/api/admin/users');
            const data = await res.json();
            if (data.success) setUsers(data.users);
        } catch (err) {
            console.error('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setActionLoading(true);
        try {
            const res = await fetch(`/api/admin/users/${editUser._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editUser)
            });
            const data = await res.json();
                if (data.success) {
                    setUsers(prev => prev.map(u => u._id === editUser._id ? editUser : u));
                    setEditUser(null);
                    MySwal.fire({
                        title: <span className="text-white">Profile Updated</span>,
                        text: 'The member record has been successfully updated.',
                        icon: 'success',
                        timer: 2000,
                        showConfirmButton: false,
                        background: '#0a0a0a',
                        color: '#ffffff',
                        customClass: { popup: 'rounded-[2rem] border border-white/10' }
                    });
                } else {
                    MySwal.fire({
                        title: <span className="text-white">Update Failed</span>,
                        text: data.error || 'Something went wrong',
                        icon: 'error',
                        background: '#0a0a0a',
                        color: '#ffffff',
                        customClass: { popup: 'rounded-2xl border border-white/10' }
                    });
                }
            } catch (err) {
                MySwal.fire({
                    title: <span className="text-white">Error</span>,
                    text: 'Connection failed',
                    icon: 'error',
                    background: '#0a0a0a',
                    color: '#ffffff',
                    customClass: { popup: 'rounded-2xl border border-white/10' }
                });
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        const result = await MySwal.fire({
            title: <span className="text-white">Delete Resident?</span>,
            text: "This action cannot be undone. All user data will be lost.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#334155',
            confirmButtonText: 'Yes, Delete Permanently',
            background: '#0a0a0a',
            color: '#cbd5e1',
            customClass: {
                popup: 'rounded-[2.5rem] p-10 border border-white/10 shadow-2xl',
                confirmButton: 'rounded-xl px-8 py-3.5 font-bold uppercase text-xs tracking-widest',
                cancelButton: 'rounded-xl px-8 py-3.5 font-bold uppercase text-xs tracking-widest'
            }
        });

        if (result.isConfirmed) {
            MySwal.fire({
                title: 'Deleting...',
                allowOutsideClick: false,
                didOpen: () => MySwal.showLoading()
            });

            try {
                const res = await fetch(`/api/admin/users/${id}`, {
                    method: 'DELETE'
                });
                const data = await res.json();
                if (data.success) {
                    setUsers(prev => prev.filter(u => u._id !== id));
                    MySwal.fire({
                        title: <span className="text-white">User Removed</span>,
                        text: 'The resident has been successfully deleted from the system.',
                        icon: 'success',
                        timer: 2000,
                        showConfirmButton: false,
                        background: '#0a0a0a',
                        color: '#ffffff',
                        customClass: { popup: 'rounded-[1.5rem] border border-white/10' }
                    });
                } else {
                    MySwal.fire({
                        title: <span className="text-white">Error</span>,
                        text: data.error || 'Deletion failed',
                        icon: 'error',
                        background: '#0a0a0a',
                        color: '#ffffff',
                        customClass: { popup: 'rounded-2xl border border-white/10' }
                    });
                }
            } catch (err) {
                MySwal.fire({
                    title: <span className="text-white">Error</span>,
                    text: 'Connection failed',
                    icon: 'error',
                    background: '#0a0a0a',
                    color: '#ffffff',
                    customClass: { popup: 'rounded-2xl border border-white/10' }
                });
            }
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center p-20">
            <span className="w-10 h-10 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="space-y-6 animate-fade-in font-sans">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-3xl font-black text-white">User Repository</h2>
                    <p className="text-gray-400 font-medium text-sm">Monitor and manage all hostel residents</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="px-4 py-2 bg-blue-900/20 border border-blue-500/20 rounded-2xl">
                        <span className="text-blue-500 font-black text-sm">{users.reduce((acc, u) => acc + (u.currentMonthMeals || 0), 0).toFixed(1)} This Month</span>
                    </div>
                    <div className="px-4 py-2 bg-purple-900/20 border border-purple-500/20 rounded-2xl">
                        <span className="text-purple-500 font-black text-sm">{users.length} Residents</span>
                    </div>
                </div>
            </div>

            <div className="overflow-hidden glass-card rounded-[2.5rem] border border-white/5 shadow-2xl bg-slate-900/50">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white/5 border-b border-white/5">
                            <th className="p-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Resident</th>
                            <th className="p-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Identity</th>
                            <th className="p-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Room</th>
                            <th className="p-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Total Mill</th>
                            <th className="p-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Access</th>
                            <th className="p-8 text-right text-[10px] font-black uppercase tracking-widest text-gray-400">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                        {users.map((user) => {
                            return (
                                <tr key={user._id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-all group">
                                    <td className="p-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-blue-600 font-black">
                                                {user.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-black text-white capitalize">{user.name}</div>
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] text-blue-500 font-bold uppercase tracking-widest">{user.session || 'N/A Session'}</span>
                                                    <span className="text-[10px] text-gray-500 font-medium font-mono lowercase">{user.email}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-8">
                                        <div className="font-mono font-black text-blue-600 dark:text-blue-400 text-xs tracking-tighter">
                                            {user.roll}
                                        </div>
                                        <div className="text-[10px] text-gray-500 font-medium">{user.mobile || 'No Mobile'}</div>
                                    </td>
                                    <td className="p-8">
                                        <div className="text-xs font-black text-slate-300">
                                            Room {user.room || 'TBD'}
                                        </div>
                                    </td>
                                    <td className="p-8">
                                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-600/10 rounded-lg">
                                            <span className="text-xs font-black text-blue-500">{user.currentMonthMeals || 0}</span>
                                        </div>
                                    </td>
                                    <td className="p-8">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${user.status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                                            <span className={`text-[10px] font-black uppercase tracking-widest ${user.status === 'active' ? 'text-green-600' : 'text-red-600'}`}>
                                                {user.status}
                                            </span>
                                        </div>
                                    </td>
                                <td className="p-8 text-right space-x-2">
                                    <div className="flex justify-end gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => setMealManageUser(user)}
                                            className="w-10 h-10 bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center hover:bg-blue-500 hover:text-white transition-all shadow-sm"
                                            title="Manage Meals"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                        </button>
                                        <button
                                            onClick={() => setEditUser(user)}
                                            className="w-10 h-10 bg-white/5 text-white rounded-xl flex items-center justify-center hover:bg-white/10 transition-all shadow-sm"
                                            title="Edit Profile"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                        </button>
                                        <button
                                            onClick={() => handleDelete(user._id)}
                                            className="w-10 h-10 bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                            );
                        })}
                    </tbody>
                    <tfoot className="bg-white/[0.02] border-t border-white/10">
                        <tr>
                            <td colSpan={3} className="p-10 text-right">
                                <div className="flex flex-col items-end">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Summary Statistics</span>
                                    <span className="text-xl font-black text-white mt-1">Global Hostel Total</span>
                                </div>
                            </td>
                            <td className="p-10">
                                <div className="flex flex-col gap-2">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-blue-500/60">Consolidated Meals</span>
                                    <div className="inline-flex items-center gap-3 px-6 py-3 bg-blue-600/10 border border-blue-500/20 rounded-[1.5rem] w-fit shadow-xl">
                                        <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
                                        <span className="text-2xl font-black text-blue-500 leading-none">
                                            {users.reduce((acc, u) => acc + (u.currentMonthMeals || 0), 0).toFixed(1)}
                                        </span>
                                    </div>
                                </div>
                            </td>
                            <td colSpan={2} className="p-10"></td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            {/* Premium Update Profile Modal */}
            {editUser && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
                    <div className="max-w-md w-full glass-card p-10 rounded-[2.5rem] shadow-2xl border border-white/10 relative overflow-hidden group max-h-[90vh] overflow-y-auto bg-slate-900">
                        <div className="absolute top-0 inset-x-0 h-2 bg-blue-600" />
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <h3 className="text-2xl font-black text-white">Profile Control</h3>
                                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Refine Member Details</p>
                            </div>
                            <button onClick={() => setEditUser(null)} className="text-gray-400 hover:text-gray-900 dark:hover:text-white transition-all">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            </button>
                        </div>

                        <form onSubmit={handleUpdate} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Full Name</label>
                                    <input
                                        type="text"
                                        className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-transparent focus:border-blue-500 focus:bg-white/10 transition-all font-bold outline-none shadow-sm text-white"
                                        value={editUser.name}
                                        onChange={(e) => setEditUser({ ...editUser, name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Access Status</label>
                                    <select
                                        className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-transparent focus:border-blue-500 focus:bg-white/10 transition-all font-bold outline-none appearance-none cursor-pointer shadow-sm text-white"
                                        value={editUser.status}
                                        onChange={(e) => setEditUser({ ...editUser, status: e.target.value })}
                                    >
                                        <option value="active">Active</option>
                                        <option value="pending">Pending</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </div>
                            </div>



                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Academic Session</label>
                                    <input
                                        type="text"
                                        className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-transparent focus:border-blue-500 focus:bg-white/10 transition-all font-bold outline-none shadow-sm text-white"
                                        value={editUser.session || ''}
                                        onChange={(e) => setEditUser({ ...editUser, session: e.target.value })}
                                        placeholder="2023-24"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Member Email</label>
                                    <input
                                        type="email"
                                        className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-transparent focus:border-blue-500 focus:bg-white/10 transition-all font-bold outline-none shadow-sm text-white"
                                        value={editUser.email || ''}
                                        onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Mobile Number</label>
                                    <input
                                        type="text"
                                        className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-transparent focus:border-blue-500 focus:bg-white/10 transition-all font-bold outline-none shadow-sm text-white"
                                        value={editUser.mobile || ''}
                                        onChange={(e) => setEditUser({ ...editUser, mobile: e.target.value })}
                                        placeholder="017xxxxxxxx"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Alotted Room</label>
                                    <input
                                        type="text"
                                        className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-transparent focus:border-blue-500 focus:bg-white/10 transition-all font-bold outline-none shadow-sm text-white"
                                        value={editUser.room}
                                        onChange={(e) => setEditUser({ ...editUser, room: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="flex-1 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-blue-500/20 uppercase tracking-widest text-[10px] active:scale-[0.98] transition-all disabled:opacity-50"
                                >
                                    {actionLoading ? 'Syncing...' : 'Confirm Update'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Meal Management Modal */}
            {mealManageUser && (
                <MealManagerModal user={mealManageUser} onClose={() => setMealManageUser(null)} />
            )}
        </div>
    );
}

function MealManagerModal({ user, onClose }: { user: any, onClose: () => void }) {
    const [dailyMeals, setDailyMeals] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchUserMeals = async () => {
        setLoading(true);
        try {
            const now = new Date();
            const month = now.getUTCMonth() + 1;
            const year = now.getUTCFullYear();
            const res = await fetch(`/api/admin/users/${user._id}/meals?month=${month}&year=${year}`);
            const data = await res.json();

            const daysInMonth = new Date(year, month, 0).getDate();
            const grid = [];
            for (let i = 1; i <= daysInMonth; i++) {
                const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
                const record = data.meals?.find((m: any) => m.date === dateStr);
                grid.push({
                    date: dateStr,
                    day: i,
                    breakfast: record ? record.breakfast : 0.5,
                    lunch: record ? record.lunch : 1.0,
                    dinner: record ? record.dinner : 1.0,
                });
            }
            setDailyMeals(grid);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUserMeals();
    }, [user._id]);

    const handleCellChange = async (date: string, field: string, value: string) => {
        const val = parseFloat(value) || 0;
        setDailyMeals(prev => prev.map(m => m.date === date ? { ...m, [field]: val } : m));

        // Auto-save to DB
        const meal = dailyMeals.find(m => m.date === date);
        const updated = { ...meal, [field]: val };

        await fetch(`/api/admin/users/${user._id}/meals`, {
            method: 'POST',
            body: JSON.stringify(updated),
            headers: { 'Content-Type': 'application/json' }
        });
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-md animate-fade-in font-sans">
            <div className="max-w-4xl w-full bg-slate-950 rounded-[3rem] shadow-2xl border border-white/10 overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-10 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
                    <div>
                        <h4 className="text-2xl font-black text-white capitalize">Meal Registry: {user.name}</h4>
                        <div className="flex items-center gap-3 mt-1">
                            <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">Daily Inventory Control</span>
                            <span className="w-1 h-1 bg-white/20 rounded-full" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-green-500">
                                Total Mill: {dailyMeals.reduce((acc, m) => acc + (parseFloat(m.breakfast) || 0) + (parseFloat(m.lunch) || 0) + (parseFloat(m.dinner) || 0), 0).toFixed(1)}
                            </span>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-gray-100 dark:hover:bg-white/5 rounded-2xl transition-all">
                        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-10">
                    {loading ? (
                        <div className="flex justify-center p-20"><span className="w-8 h-8 border-2 border-t-blue-600 rounded-full animate-spin" /></div>
                    ) : (
                        <div className="glass-card rounded-3xl border border-white/10 overflow-hidden bg-slate-900/50">
                            <table className="w-full">
                                <thead className="bg-white/5 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-white/5">
                                    <tr>
                                        <th className="p-6 text-left">Date</th>
                                        <th className="p-6 text-center">Breakfast</th>
                                        <th className="p-6 text-center">Lunch</th>
                                        <th className="p-6 text-center">Dinner</th>
                                        <th className="p-6 text-right">Daily total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                                    {dailyMeals.map((dm) => (
                                        <tr key={dm.date} className="hover:bg-blue-50/50 dark:hover:bg-white/5 transition-all">
                                            <td className="p-6">
                                                <div className="font-bold text-[10px] text-gray-500">
                                                    {new Date(dm.date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                                    <span className="text-[10px] font-medium opacity-60 ml-2">{new Date(dm.date).toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                                                </div>
                                            </td>
                                            <td className="p-6">
                                                <input
                                                    type="number" step="0.5"
                                                    className="w-20 mx-auto px-3 py-2 text-center bg-white/5 rounded-xl font-black text-sm outline-none focus:ring-2 focus:ring-blue-500 text-white"
                                                    value={dm.breakfast}
                                                    onChange={(e) => handleCellChange(dm.date, 'breakfast', e.target.value)}
                                                />
                                            </td>
                                            <td className="p-6">
                                                <input
                                                    type="number" step="1.0"
                                                    className="w-20 mx-auto px-3 py-2 text-center bg-white/5 rounded-xl font-black text-sm outline-none focus:ring-2 focus:ring-blue-500 text-white"
                                                    value={dm.lunch}
                                                    onChange={(e) => handleCellChange(dm.date, 'lunch', e.target.value)}
                                                />
                                            </td>
                                            <td className="p-6">
                                                <input
                                                    type="number" step="1.0"
                                                    className="w-20 mx-auto px-3 py-2 text-center bg-white/5 rounded-xl font-black text-sm outline-none focus:ring-2 focus:ring-blue-500 text-white"
                                                    value={dm.dinner}
                                                    onChange={(e) => handleCellChange(dm.date, 'dinner', e.target.value)}
                                                />
                                            </td>
                                            <td className="p-6 text-right">
                                                <span className={`text-sm font-black ${dm.breakfast + dm.lunch + dm.dinner === 0 ? 'text-red-500' : 'text-blue-600'}`}>
                                                    {(dm.breakfast + dm.lunch + dm.dinner).toFixed(1)}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
