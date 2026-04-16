'use client';

import { useState, useEffect } from 'react';

export default function AdminFinancials() {
    const [expenses, setExpenses] = useState<any[]>([]);
    const [report, setReport] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const now = new Date();
            const month = now.getUTCMonth() + 1;
            const year = now.getUTCFullYear();

            const [expRes, reportRes] = await Promise.all([
                fetch('/api/expenses'),
                fetch(`/api/reports/monthly?month=${month}&year=${year}`)
            ]);

            const expData = await expRes.json();
            const reportData = await reportRes.json();

            if (expData.success) setExpenses(expData.data);
            if (reportData.success) setReport(reportData);
        } catch (err) {
            console.error('Failed to fetch financials');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchData();
    }, []);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);
        const formData = new FormData(e.currentTarget);
        const body = Object.fromEntries(formData);

        try {
            const res = await fetch('/api/expenses', {
                method: 'POST',
                body: JSON.stringify(body),
                headers: { 'Content-Type': 'application/json' }
            });
            const result = await res.json();
            
            if (result.success) {
                const Swal = (await import('sweetalert2')).default;
                const withReactContent = (await import('sweetalert2-react-content')).default;
                const MySwal = withReactContent(Swal);
                
                await MySwal.fire({
                    title: <span className="text-white">Authorized</span>,
                    text: 'The expenditure has been logged successfully.',
                    icon: 'success',
                    background: '#0a0a0a',
                    color: '#ffffff',
                    timer: 2000,
                    showConfirmButton: false,
                    customClass: { popup: 'rounded-3xl border border-white/10' }
                });
                
                (e.target as HTMLFormElement).reset();
                fetchData();
            }
        } catch (err) {
            console.error('Submission failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleViewDetails = async (exp: any) => {
        const Swal = (await import('sweetalert2')).default;
        const withReactContent = (await import('sweetalert2-react-content')).default;
        const MySwal = withReactContent(Swal);

        MySwal.fire({
            title: <span className="text-white">Transaction Details</span>,
            html: `
                <div className="text-left space-y-4 p-4 text-gray-300">
                    <div class="flex justify-between border-b border-white/10 pb-2">
                        <span class="text-[10px] font-black uppercase text-blue-500">Timeline</span>
                        <span class="text-sm font-bold text-white">${new Date(exp.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                    <div class="flex justify-between border-b border-white/10 pb-2">
                        <span class="text-[10px] font-black uppercase text-rose-500">Amount</span>
                        <span class="text-sm font-black text-white">৳${exp.amount}</span>
                    </div>
                    <div class="space-y-2">
                        <span class="text-[10px] font-black uppercase text-gray-500">Identity/Description</span>
                        <p class="text-xs bg-white/5 p-4 rounded-xl leading-relaxed text-gray-200">${exp.description}</p>
                    </div>
                </div>
            `,
            background: '#0a0a0a',
            showCloseButton: true,
            showConfirmButton: false,
            customClass: { popup: 'rounded-[2rem] border border-white/10 shadow-2xl' }
        });
    };

    const handleEditExpense = async (exp: any) => {
        const Swal = (await import('sweetalert2')).default;
        const withReactContent = (await import('sweetalert2-react-content')).default;
        const MySwal = withReactContent(Swal);

        const { value: formValues } = await MySwal.fire({
            title: <span className="text-white">Adjust Transaction</span>,
            html: `
                <div class="space-y-6 p-4">
                    <div class="space-y-2 text-left">
                        <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Modify Amount (৳)</label>
                        <input id="swal-amount" type="number" step="0.01" class="w-full px-6 py-4 rounded-xl bg-white/5 border border-white/10 text-white font-black text-lg outline-none focus:border-blue-500" value="${exp.amount}">
                    </div>
                    <div class="space-y-2 text-left">
                        <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Modify Timeline</label>
                        <input id="swal-date" type="date" class="w-full px-6 py-4 rounded-xl bg-white/5 border border-white/10 text-white font-bold outline-none text-xs" value="${exp.date.split('T')[0]}">
                    </div>
                    <div class="space-y-2 text-left">
                        <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Update Identity</label>
                        <textarea id="swal-desc" class="w-full px-6 py-4 rounded-xl bg-white/5 border border-white/10 text-white font-bold outline-none text-sm" rows="3">${exp.description}</textarea>
                    </div>
                </div>
            `,
            background: '#0a0a0a',
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Authorize Change',
            cancelButtonText: 'Discard',
            customClass: {
                popup: 'rounded-[2.5rem] border border-white/10 shadow-2xl px-4',
                confirmButton: 'bg-blue-600 px-8 py-3 rounded-xl font-black uppercase tracking-widest text-xs',
                cancelButton: 'bg-white/5 px-8 py-3 rounded-xl font-black uppercase tracking-widest text-xs text-gray-400'
            },
            preConfirm: () => {
                return {
                    amount: (document.getElementById('swal-amount') as HTMLInputElement).value,
                    date: (document.getElementById('swal-date') as HTMLInputElement).value,
                    description: (document.getElementById('swal-desc') as HTMLTextAreaElement).value
                }
            }
        });

        if (formValues) {
            try {
                const res = await fetch(`/api/expenses/${exp._id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formValues)
                });
                const data = await res.json();
                if (data.success) {
                    MySwal.fire({
                        title: 'Success',
                        text: 'Transaction updated successfully!',
                        icon: 'success',
                        background: '#0a0a0a',
                        color: '#fff',
                        timer: 2000,
                        showConfirmButton: false
                    });
                    fetchData();
                } else {
                    MySwal.fire('Error', data.error || 'Update failed', 'error');
                }
            } catch (err) {
                console.error('Update failed');
            }
        }
    };

    const handleDeleteExpense = async (id: string) => {
        const Swal = (await import('sweetalert2')).default;
        const withReactContent = (await import('sweetalert2-react-content')).default;
        const MySwal = withReactContent(Swal);

        const result = await MySwal.fire({
            title: <span className="text-white">Delete Transaction?</span>,
            text: "This operation cannot be reversed in the ledger.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, Purge',
            cancelButtonText: 'No, Keep',
            background: '#0a0a0a',
            color: '#fff',
            customClass: {
                popup: 'rounded-3xl border border-white/10',
                confirmButton: 'bg-rose-600 px-8 py-3 rounded-xl font-black uppercase tracking-widest text-xs',
                cancelButton: 'bg-white/5 px-8 py-3 rounded-xl font-black uppercase tracking-widest text-xs text-gray-400'
            }
        });

        if (result.isConfirmed) {
            const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
            const data = await res.json();
            if (data.success) {
                MySwal.fire({ title: 'Purged', icon: 'success', background: '#0a0a0a', color: '#fff', timer: 1500, showConfirmButton: false });
                fetchData();
            }
        }
    };

    if (loading && expenses.length === 0) return (
        <div className="flex items-center justify-center p-20 text-gray-400 font-black animate-pulse uppercase tracking-widest text-xs">
            Calculating Ledger...
        </div>
    );

    return (
        <div className="space-y-12 animate-fade-in pb-20">
            {/* Header Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-card p-8 rounded-[2.5rem] bg-slate-900/50 border border-white/5">
                    <p className="text-[10px] font-black uppercase tracking-widest text-blue-500 mb-1">Monthly Total Expense</p>
                    <h2 className="text-4xl font-black text-white">৳{report?.report?.totalExpense || 0}</h2>
                </div>
                <div className="glass-card p-8 rounded-[2.5rem] bg-slate-900/50 border border-white/5">
                    <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-1">Mill Rate</p>
                    <h2 className="text-4xl font-black text-white">৳{report?.report?.perMealCost || 0}</h2>
                </div>
                <div className="glass-card p-8 rounded-[2.5rem] bg-slate-900/50 border border-white/5">
                    <p className="text-[10px] font-black uppercase tracking-widest text-purple-500 mb-1">Total Resident Meals</p>
                    <h2 className="text-4xl font-black text-white">{report?.report?.totalMeal || 0}</h2>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* 📝 New Transaction Form */}
                <div className="space-y-6">
                    <h3 className="text-xl font-black ml-4">Authorize Expenditure</h3>
                    <div className="glass-card p-10 rounded-[3rem] border border-white/5 shadow-2xl bg-slate-900/50 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-bl-full" />
                        <form className="space-y-6" onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Amount (৳)</label>
                                    <input name="amount" type="number" step="0.01" className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-transparent focus:border-blue-500 transition-all font-black text-lg outline-none text-white" required placeholder="0.00" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Timeline</label>
                                    <input name="date" type="date" className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-transparent focus:border-blue-500 transition-all font-bold outline-none text-xs text-white" required defaultValue={new Date().toISOString().split('T')[0]} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Identity/Description</label>
                                <textarea name="description" className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-transparent focus:border-blue-500 transition-all font-bold outline-none text-white text-sm" rows={2} required placeholder="Bazaar, Utilities, etc..."></textarea>
                            </div>
                            <button type="submit" disabled={submitting} className="w-full py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black rounded-2xl shadow-xl hover:scale-[1.01] active:scale-[0.98] transition-all uppercase tracking-widest text-[10px] disabled:opacity-50">
                                {submitting ? 'Authorizing...' : 'Log Transaction'}
                            </button>
                        </form>
                    </div>
                </div>

                {/* 📜 Recent Ledger */}
                <div className="space-y-6">
                    <h3 className="text-xl font-black ml-4">Internal Ledger</h3>
                    <div className="glass-card rounded-[3rem] border border-white/5 shadow-2xl bg-slate-900/50 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-white/5 text-[9px] uppercase font-black tracking-widest text-gray-500 border-b border-white/5">
                                    <tr>
                                        <th className="px-8 py-6">Timeline</th>
                                        <th className="px-8 py-6">Identity</th>
                                        <th className="px-8 py-6">Debit</th>
                                        <th className="px-8 py-6 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {expenses.length > 0 ? expenses.slice(0, 8).map((exp, i) => (
                                        <tr key={i} className="hover:bg-white/5 transition-all group">
                                            <td className="px-8 py-5">
                                                <p className="text-[10px] font-black text-white">{new Date(exp.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</p>
                                                <p className="text-[9px] font-bold text-gray-500 uppercase tracking-tighter">Ref #{exp._id.slice(-4)}</p>
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="text-sm font-bold text-gray-200 max-w-[150px] truncate">{exp.description}</div>
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="text-sm font-black text-rose-500">৳{exp.amount}</div>
                                            </td>
                                            <td className="px-8 py-5 text-right">
                                                <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                                    <button onClick={() => handleViewDetails(exp)} title="View Details" className="p-2 bg-blue-500/10 text-blue-500 rounded-lg hover:bg-blue-500 hover:text-white transition-all"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" strokeWidth="2.5"/><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" strokeWidth="2.5"/></svg></button>
                                                    <button onClick={() => handleEditExpense(exp)} title="Edit Entry" className="p-2 bg-amber-500/10 text-amber-500 rounded-lg hover:bg-amber-500 hover:text-white transition-all"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" strokeWidth="2.5"/></svg></button>
                                                    <button onClick={() => handleDeleteExpense(exp._id)} title="Delete Entry" className="p-2 bg-rose-500/10 text-rose-500 rounded-lg hover:bg-rose-500 hover:text-white transition-all"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth="2.5"/></svg></button>
                                                </div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan={3} className="px-8 py-20 text-center text-[10px] font-bold text-gray-500 uppercase tracking-widest">No entries found</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* 📊 Full Monthly Breakdown */}
            <div className="space-y-6 pt-10">
                <div className="flex items-center justify-between px-4">
                    <h3 className="text-2xl font-black">Resident Billing Matrix</h3>
                    <span className="px-4 py-1.5 bg-blue-600/10 border border-blue-500/20 rounded-full text-[10px] font-black uppercase text-blue-500 tracking-widest">
                        Total Collectible: ৳{report?.data?.reduce((acc: number, curr: any) => acc + curr.studentBill, 0).toFixed(2) || 0}
                    </span>
                </div>
                <div className="glass-card rounded-[3rem] border border-white/5 shadow-2xl bg-slate-900/50 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-white/5 text-[10px] uppercase font-black tracking-widest text-gray-400 border-b border-white/5">
                                <tr>
                                    <th className="px-8 py-7">Resident</th>
                                    <th className="px-8 py-7">Roll/Room</th>
                                    <th className="px-8 py-7 text-center">Meals</th>
                                    <th className="px-8 py-7 text-right">Payable (৳)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {report?.data?.map((student: any) => (
                                    <tr key={student._id} className="hover:bg-white/5 transition-all group">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-xl bg-blue-600/10 flex items-center justify-center text-blue-500 font-black text-xs">
                                                    {student.name.charAt(0)}
                                                </div>
                                                <span className="font-bold text-white">{student.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="text-xs font-bold text-gray-400">{student.roll}</div>
                                            <div className="text-[10px] font-black text-blue-600 uppercase">Room {student.room || 'TBD'}</div>
                                        </td>
                                        <td className="px-8 py-6 text-center font-black text-white">{student.totalMeal}</td>
                                        <td className="px-8 py-6 text-right font-black text-blue-500 text-lg">৳{student.studentBill}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
