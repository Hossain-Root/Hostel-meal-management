'use client';

import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

export default function AdminAdmissions() {
    const [admissions, setAdmissions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingAdmission, setEditingAdmission] = useState<any>(null);
    const [isUpdating, setIsUpdating] = useState(false);

    const fetchAdmissions = async () => {
        try {
            const res = await fetch('/api/admin/admissions');
            const data = await res.json();
            if (data.success) setAdmissions(data.admissions);
        } catch (err) {
            setError('Failed to fetch admissions');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAdmissions();
    }, []);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingAdmission) return;
        setIsUpdating(true);

        try {
            const res = await fetch(`/api/admin/admissions/${editingAdmission._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editingAdmission)
            });
            const data = await res.json();

            if (data.success) {
                setAdmissions(prev => prev.map(a => a._id === editingAdmission._id ? editingAdmission : a));
                setEditingAdmission(null);
                MySwal.fire({
                    title: <span className="text-white">Updated!</span>,
                    text: 'Admission details have been modified.',
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false,
                    background: '#0a0a0a',
                    color: '#ffffff',
                    customClass: { popup: 'rounded-[2.5rem] border border-white/10 shadow-2xl' }
                });
            } else {
                MySwal.fire({ 
                    title: <span className="text-white">Error</span>, 
                    text: data.error || 'Update failed', 
                    icon: 'error',
                    background: '#0a0a0a',
                    color: '#ffffff',
                    customClass: { popup: 'rounded-2xl border border-white/10' }
                });
            }
        } catch (err) {
            MySwal.fire({ 
                title: <span className="text-white">Error</span>, 
                text: 'Connection error', 
                icon: 'error',
                background: '#0a0a0a',
                color: '#ffffff',
                customClass: { popup: 'rounded-2xl border border-white/10' }
            });
        } finally {
            setIsUpdating(false);
        }
    };

    const handleAction = async (id: string, type: 'approve' | 'reject') => {
        const isApprove = type === 'approve';

        const result = await MySwal.fire({
            title: <span className="text-white">{isApprove ? 'Approve Admission?' : 'Reject Request?'}</span>,
            text: isApprove
                ? 'This student will be granted access to the system.'
                : 'This application will be permanently deleted.',
            icon: isApprove ? 'question' : 'warning',
            showCancelButton: true,
            confirmButtonColor: isApprove ? '#16a34a' : '#dc2626',
            cancelButtonColor: '#334155',
            confirmButtonText: isApprove ? 'Yes, Approve' : 'Yes, Reject',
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
                title: isApprove ? 'Approving...' : 'Rejecting...',
                allowOutsideClick: false,
                didOpen: () => MySwal.showLoading()
            });

            try {
                // Corrected endpoint: POST to [id] for approve, DELETE to [id] for reject
                const res = await fetch(`/api/admin/admissions/${id}`, {
                    method: isApprove ? 'POST' : 'DELETE'
                });
                const resultData = await res.json();

                if (resultData.success) {
                    setAdmissions(prev => prev.filter(a => a._id !== id));
                    MySwal.fire({
                        title: <span className="text-white">{isApprove ? 'Accepted!' : 'Rejected!'}</span>,
                        text: resultData.message,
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
                        text: resultData.error || 'Action failed',
                        icon: 'error',
                        background: '#0a0a0a',
                        color: '#ffffff',
                        confirmButtonColor: '#2563eb',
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
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-3xl font-black text-white">Admission Requests</h2>
                    <p className="text-gray-500 font-medium text-sm">Review and manage new student applications</p>
                </div>
                <div className="px-4 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-2xl">
                    <span className="text-blue-600 font-black text-sm">{admissions.length} Pending</span>
                </div>
            </div>

            {admissions.length === 0 ? (
                <div className="p-20 text-center glass-card rounded-[2.5rem] border border-dashed border-white/10 bg-transparent">
                    <div className="w-16 h-16 bg-gray-100 dark:bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
                    </div>
                    <p className="text-gray-400 font-black uppercase tracking-widest text-[10px]">No pending applications in the queue</p>
                </div>
            ) : (
                <div className="overflow-hidden glass-card rounded-[2.5rem] border border-white/5 shadow-2xl bg-slate-900/50">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white/5 border-b border-white/5">
                                <th className="p-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Student Profile</th>
                                <th className="p-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Credentials</th>
                                <th className="p-8 text-[10px] font-black uppercase tracking-widest text-gray-400">Submission</th>
                                <th className="p-8 text-right text-[10px] font-black uppercase tracking-widest text-gray-400">Action Center</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                            {admissions.map((admission) => (
                                <tr key={admission._id} className="hover:bg-white/5 transition-all group">
                                    <td className="p-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-blue-500/20">
                                                {admission.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-black text-white capitalize">{admission.name}</div>
                                                <div className="text-xs text-blue-600 font-bold">Room {admission.room || 'TBD'}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-8">
                                        <div className="font-mono text-xs font-black text-gray-600 dark:text-gray-300">Roll: {admission.roll}</div>
                                        <div className="text-xs text-blue-500 font-bold uppercase tracking-tighter">Session: {admission.session}</div>
                                    </td>
                                    <td className="p-8">
                                        <div className="text-xs font-black text-gray-500 uppercase tracking-tight">
                                            {new Date(admission.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                        </div>
                                    </td>
                                    <td className="p-8 text-right">
                                        <div className="flex justify-end gap-3 opacity-80 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => setEditingAdmission(admission)}
                                                className="h-10 px-6 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 text-[10px] font-black rounded-xl uppercase tracking-widest active:scale-95 transition-all"
                                            >
                                                Update
                                            </button>
                                            <button
                                                onClick={() => handleAction(admission._id, 'approve')}
                                                className="h-10 px-6 bg-green-500 hover:bg-green-600 text-white text-[10px] font-black rounded-xl uppercase tracking-widest shadow-lg shadow-green-500/20 active:scale-95 transition-all"
                                            >
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => handleAction(admission._id, 'reject')}
                                                className="h-10 px-6 bg-red-500 hover:bg-red-600 text-white text-[10px] font-black rounded-xl uppercase tracking-widest shadow-lg shadow-red-500/20 active:scale-95 transition-all"
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Editing Modal */}
            {editingAdmission && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 z-[60] animate-in fade-in duration-300">
                    <div className="bg-slate-950 w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/10">
                        <div className="p-10">
                            <h3 className="text-2xl font-black mb-8 text-white">Modify Admission Data</h3>
                            <form onSubmit={handleUpdate} className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Full Name</label>
                                        <input
                                            type="text"
                                            value={editingAdmission.name}
                                            onChange={(e) => setEditingAdmission({ ...editingAdmission, name: e.target.value })}
                                            className="w-full px-5 py-3.5 rounded-2xl bg-white/5 border-transparent border-2 focus:border-blue-500 transition-all outline-none font-bold text-sm text-white"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Roll Number</label>
                                        <input
                                            type="text"
                                            value={editingAdmission.roll}
                                            onChange={(e) => setEditingAdmission({ ...editingAdmission, roll: e.target.value })}
                                            className="w-full px-5 py-3.5 rounded-2xl bg-white/5 border-transparent border-2 focus:border-blue-500 transition-all outline-none font-bold text-sm text-white"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Academic Session</label>
                                        <input
                                            type="text"
                                            value={editingAdmission.session || ''}
                                            onChange={(e) => setEditingAdmission({ ...editingAdmission, session: e.target.value })}
                                            className="w-full px-5 py-3.5 rounded-2xl bg-white/5 border-transparent border-2 focus:border-blue-500 transition-all outline-none font-bold text-sm text-white"
                                            required
                                            placeholder="2023-24"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Email Identity</label>
                                        <input
                                            type="email"
                                            value={editingAdmission.email || ''}
                                            onChange={(e) => setEditingAdmission({ ...editingAdmission, email: e.target.value })}
                                            className="w-full px-5 py-3.5 rounded-2xl bg-white/5 border-transparent border-2 focus:border-blue-500 transition-all outline-none font-bold text-sm text-white"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Room No</label>
                                        <input
                                            type="text"
                                            value={editingAdmission.room || ''}
                                            onChange={(e) => setEditingAdmission({ ...editingAdmission, room: e.target.value })}
                                            className="w-full px-5 py-3.5 rounded-2xl bg-white/5 border-transparent border-2 focus:border-blue-500 transition-all outline-none font-bold text-sm text-white"
                                            placeholder="TBD"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Mobile No</label>
                                        <input
                                            type="text"
                                            value={editingAdmission.mobile || ''}
                                            onChange={(e) => setEditingAdmission({ ...editingAdmission, mobile: e.target.value })}
                                            className="w-full px-5 py-3.5 rounded-2xl bg-white/5 border-transparent border-2 focus:border-blue-500 transition-all outline-none font-bold text-sm text-white"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setEditingAdmission(null)}
                                        className="flex-1 py-4 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-500 dark:text-gray-300 text-[10px] font-black rounded-2xl uppercase tracking-widest transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isUpdating}
                                        className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black rounded-2xl uppercase tracking-widest shadow-xl shadow-blue-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
                                    >
                                        {isUpdating ? 'Updating...' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
