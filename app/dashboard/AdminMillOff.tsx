'use client';

import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

export default function AdminMillOff() {
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editDates, setEditDates] = useState({ fromDate: '', toDate: '' });

    const formatDate = (dateStr: string) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return dateStr;
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const fetchRequests = async () => {
        try {
            const res = await fetch('/api/admin/milloff');
            const data = await res.json();
            if (data.success) setRequests(data.requests);
        } catch (err) {
            console.error('Failed to fetch mill off requests');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleAction = async (id: string, action: 'approve' | 'reject', customDates?: { fromDate: string, toDate: string }) => {
        const result = await MySwal.fire({
            title: <span className="text-white">Confirm {action}?</span>,
            text: action === 'approve' ? "This will automatically zero out the student's meals for the requested dates." : "This request will be marked as rejected.",
            icon: action === 'approve' ? 'warning' : 'info',
            showCancelButton: true,
            confirmButtonText: `Yes, ${action}`,
            confirmButtonColor: action === 'approve' ? '#22c55e' : '#ef4444',
            background: '#0a0a0a',
            color: '#cbd5e1',
            customClass: { 
                popup: 'rounded-[2.5rem] border border-white/10 shadow-2xl p-10',
                confirmButton: 'rounded-xl px-8 py-3.5 font-black uppercase text-xs tracking-widest',
                cancelButton: 'rounded-xl px-8 py-3.5 font-black uppercase text-xs tracking-widest'
            }
        });

        if (result.isConfirmed) {
            try {
                const method = action === 'approve' ? 'POST' : 'DELETE';
                const url = `/api/admin/milloff/${id}`;
                const res = await fetch(url, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: action === 'approve' ? JSON.stringify(customDates || {}) : undefined
                });
                const data = await res.json();
                if (data.success) {
                    MySwal.fire({
                        title: <span className="text-white">Success</span>,
                        text: data.message,
                        icon: 'success',
                        background: '#0a0a0a',
                        color: '#ffffff',
                        customClass: { popup: 'rounded-3xl border border-white/10' }
                    });
                    setEditingId(null);
                    fetchRequests();
                } else {
                    MySwal.fire({ 
                        title: <span className="text-white">Error</span>, 
                        text: data.error, 
                        icon: 'error',
                        background: '#0a0a0a',
                        color: '#ffffff'
                    });
                }
            } catch (err) {
                MySwal.fire({ 
                    title: <span className="text-white">Error</span>, 
                    text: 'Operation failed', 
                    icon: 'error',
                    background: '#0a0a0a',
                    color: '#ffffff'
                });
            }
        }
    };

    if (loading) return <div className="p-20 text-center"><span className="w-10 h-10 border-4 border-t-blue-600 rounded-full animate-spin inline-block" /></div>;

    return (
        <div className="space-y-10 animate-fade-in">
            <div>
                <h2 className="text-3xl font-black text-white underline decoration-red-500/30 decoration-8 underline-offset-8">Meal-Off Applications</h2>
                <p className="text-slate-400 font-bold text-sm mt-3 uppercase tracking-widest px-1">Review student applications for temporary meal pauses</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {requests.length > 0 ? requests.map((req) => (
                    <div key={req._id} className="glass-card p-10 rounded-[2.5rem] border border-white/5 shadow-2xl bg-slate-900/40 relative overflow-hidden group transition-all duration-500">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-red-600/5 rounded-bl-full group-hover:scale-125 transition-transform" />
                        <div className="flex items-center gap-5 mb-8">
                            <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center font-black text-xl text-white shadow-lg shadow-blue-500/30">
                                {req.studentName.charAt(0)}
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-gray-900 dark:text-white capitalize">{req.studentName}</h3>
                                <p className="text-[10px] font-black uppercase tracking-widest text-blue-600">Roll: {req.roll}</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="p-6 bg-slate-900/50 rounded-2xl border border-white/5 relative">
                                {editingId === req._id ? (
                                    <div className="space-y-4">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-blue-500 block ml-1">Edit Approved Dates</span>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="space-y-1">
                                                <label className="text-[9px] uppercase font-black text-slate-500 ml-1">From</label>
                                                <input
                                                    type="date"
                                                    value={editDates.fromDate}
                                                    onChange={(e) => setEditDates({ ...editDates, fromDate: e.target.value })}
                                                    className="w-full bg-white/5 border-none rounded-xl text-xs font-bold p-3 text-white focus:ring-1 focus:ring-blue-500 outline-none"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-[9px] uppercase font-black text-slate-500 ml-1">To</label>
                                                <input
                                                    type="date"
                                                    value={editDates.toDate}
                                                    onChange={(e) => setEditDates({ ...editDates, toDate: e.target.value })}
                                                    className="w-full bg-white/5 border-none rounded-xl text-xs font-bold p-3 text-white focus:ring-1 focus:ring-blue-500 outline-none"
                                                />
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setEditingId(null)}
                                            className="text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors"
                                        >
                                            Cancel Editing
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Requested Dates</span>
                                            <button
                                                onClick={() => {
                                                    setEditingId(req._id);
                                                    setEditDates({ fromDate: req.fromDate.split('T')[0], toDate: req.toDate.split('T')[0] });
                                                }}
                                                className="text-[10px] font-black text-blue-500 hover:underline px-2 py-1 bg-blue-500/10 rounded-lg transition-all"
                                            >
                                                Change Dates
                                            </button>
                                        </div>
                                        <div className="flex items-center gap-4 text-xs font-bold text-slate-300">
                                            <span className="px-3 py-1.5 bg-white/5 rounded-lg border border-white/5">{formatDate(req.fromDate)}</span>
                                            <span className="text-slate-600">to</span>
                                            <span className="px-3 py-1.5 bg-white/5 rounded-lg border border-white/5">{formatDate(req.toDate)}</span>
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="space-y-3">
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 block ml-1">Reason for Absence</span>
                                <p className="text-sm font-bold text-slate-400 italic leading-relaxed px-1">"{req.reason}"</p>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    onClick={() => handleAction(req._id, 'reject')}
                                    className="flex-1 py-4 bg-white/5 hover:bg-red-500/10 text-slate-500 hover:text-red-500 font-black rounded-2xl text-[10px] uppercase tracking-widest transition-all active:scale-95"
                                >
                                    Reject
                                </button>
                                <button
                                    onClick={() => handleAction(req._id, 'approve', editingId === req._id ? editDates : undefined)}
                                    className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest shadow-xl shadow-blue-500/20 transition-all active:scale-95"
                                >
                                    {editingId === req._id ? 'Save & Authorize' : 'Authorize Pause'}
                                </button>
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="col-span-1 md:col-span-2 p-20 glass-card rounded-[2.5rem] border border-gray-100 dark:border-white/5 text-center bg-white dark:bg-gray-900/50">
                        <div className="w-16 h-16 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <h4 className="text-xl font-bold text-gray-400 mb-2 uppercase tracking-widest">Clear Queue</h4>
                        <p className="text-gray-500 font-medium">No pending meal-off applications found in the system</p>
                    </div>
                )}
            </div>
        </div>
    );
}
