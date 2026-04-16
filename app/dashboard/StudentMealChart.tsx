'use client';

import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

export default function StudentMealChart({ userId }: { userId: string }) {
    const [meals, setMeals] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showOffModal, setShowOffModal] = useState(false);
    const [offRequest, setOffRequest] = useState({ fromDate: '', toDate: '', reason: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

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

    const fetchMeals = async () => {
        try {
            const now = new Date();
            const month = now.getUTCMonth() + 1;
            const year = now.getUTCFullYear();
            const res = await fetch(`/api/reports/monthly?month=${month}&year=${year}`);
            const data = await res.json();

            // For simplicity in this demo, we'll try to get daily details 
            // since the report API might only give totals. 
            // Let's assume we have a daily-details endpoint or we calculate it.
            // Actually, let's just generate the 30/31 days and fetch actual records.
            const daysInMonth = new Date(year, month, 0).getDate();
            const dailyData = [];

            // Fetch actual meal records from DB
            const mealsRes = await fetch(`/api/students/meals?month=${month}&year=${year}`);
            const mealsData = await mealsRes.json();
            const actualMeals = mealsData.success ? mealsData.meals : [];

            for (let i = 1; i <= daysInMonth; i++) {
                const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
                const record = actualMeals.find((m: any) => m.date === dateStr);
                dailyData.push({
                    date: dateStr,
                    day: i,
                    breakfast: record ? record.breakfast : 0.5,
                    lunch: record ? record.lunch : 1,
                    dinner: record ? record.dinner : 1,
                });
            }
            setMeals(dailyData);
        } catch (err) {
            console.error('Failed to fetch meals');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMeals();
    }, []);

    const handleSubmitOff = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const res = await fetch('/api/students/milloff', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(offRequest)
            });
            const data = await res.json();
            if (data.success) {
                setShowOffModal(false);
                setOffRequest({ fromDate: '', toDate: '', reason: '' });
                MySwal.fire({
                    title: 'Submitted!',
                    text: 'Your meal-off request is pending admin approval.',
                    icon: 'success',
                    customClass: { popup: 'rounded-3xl' }
                });
            } else {
                MySwal.fire({ title: 'Error', text: data.error, icon: 'error' });
            }
        } catch (err) {
            MySwal.fire({ title: 'Error', text: 'Connection failed', icon: 'error' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const totalMeals = meals.reduce((acc, curr) => acc + curr.breakfast + curr.lunch + curr.dinner, 0);

    if (loading) return <div className="p-20 text-center"><span className="w-10 h-10 border-4 border-t-blue-600 rounded-full animate-spin inline-block" /></div>;

    return (
        <div className="space-y-10">
            <div className="space-y-10 animate-fade-in">
                <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-black text-white underline decoration-blue-500/30 decoration-8 underline-offset-8">Meal Schedule</h2>
                    <p className="text-gray-500 font-bold text-sm mt-3 uppercase tracking-widest">Personalized consumption patterns for this month</p>
                </div>
                <button
                    onClick={() => setShowOffModal(true)}
                    className="px-8 py-4 bg-red-500 hover:bg-red-600 text-white text-xs font-black rounded-2xl uppercase tracking-[0.2em] shadow-xl shadow-red-500/20 active:scale-95 transition-all"
                >
                    Apply Meal Off
                </button>
            </div>

            <div className="glass-card rounded-[2.5rem] border border-white/5 shadow-2xl overflow-hidden bg-slate-900/50 backdrop-blur-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-white/5 text-white border-b border-white/5">
                            <tr>
                                <th className="p-8 text-[11px] font-black uppercase tracking-[0.2em] text-indigo-200">Session Date</th>
                                <th className="p-8 text-center text-[11px] font-black uppercase tracking-[0.2em] text-indigo-200">Breakfast (0.5)</th>
                                <th className="p-8 text-center text-[11px] font-black uppercase tracking-[0.2em] text-indigo-200">Lunch (1.0)</th>
                                <th className="p-8 text-center text-[11px] font-black uppercase tracking-[0.2em] text-indigo-200">Dinner (1.0)</th>
                                <th className="p-8 text-right text-[11px] font-black uppercase tracking-[0.2em] text-indigo-200">Total Units</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {meals.map((m) => {
                                const isOff = m.breakfast + m.lunch + m.dinner === 0;
                                return (
                                    <tr key={m.date} className={`transition-all duration-300 ${isOff ? 'bg-rose-950/20' : 'hover:bg-white/5'}`}>
                                        <td className="p-6">
                                            <div className="flex items-center gap-5">
                                                <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-black shadow-sm ${isOff ? 'bg-rose-900 text-rose-600' : 'bg-white/5 text-white'}`}>
                                                    <span className="text-sm">{m.day}</span>
                                                </div>
                                                <span className={`text-[10px] font-black uppercase tracking-widest ${isOff ? 'text-rose-400' : 'text-gray-400'}`}>
                                                    {new Date(m.date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })} • {new Date(m.date).toLocaleDateString('en-GB', { weekday: 'long' })}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-6 text-center">
                                            <span className={`inline-block px-4 py-1.5 rounded-xl text-xs font-black transition-all ${isOff ? 'bg-rose-900/20 text-rose-400 opacity-40' : 'bg-white/5 text-white hover:bg-white/10'}`}>
                                                {m.breakfast}
                                            </span>
                                        </td>
                                        <td className="p-6 text-center">
                                            <span className={`inline-block px-4 py-1.5 rounded-xl text-xs font-black transition-all ${isOff ? 'bg-rose-900/20 text-rose-400 opacity-40' : 'bg-white/5 text-white hover:bg-white/10'}`}>
                                                {m.lunch}
                                            </span>
                                        </td>
                                        <td className="p-6 text-center">
                                            <span className={`inline-block px-4 py-1.5 rounded-xl text-xs font-black transition-all ${isOff ? 'bg-rose-900/20 text-rose-400 opacity-40' : 'bg-white/5 text-white hover:bg-white/10'}`}>
                                                {m.dinner}
                                            </span>
                                        </td>
                                        <td className="p-6 text-right">
                                            <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-[12px] font-black shadow-lg transition-transform hover:scale-105 ${isOff ? 'bg-rose-600 text-white shadow-rose-500/30' : 'bg-white/10 text-white shadow-black/20'}`}>
                                                {isOff && <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>}
                                                <span>{(m.breakfast + m.lunch + m.dinner).toFixed(1)}</span>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                        <tfoot className="bg-white/5 border-t-2 border-white/5">
                            <tr>
                                <td colSpan={4} className="p-10 text-xs font-black uppercase tracking-[0.4em] text-gray-500">Monthly Aggregated Consumption Profile</td>
                                <td className="p-10 text-right">
                                    <div className="inline-flex flex-col items-end gap-1">
                                        <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Net Meal Units</span>
                                        <span className="text-5xl font-black text-white tabular-nums tracking-tighter">{totalMeals.toFixed(1)}</span>
                                    </div>
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>

            {/* Modal */}
            {showOffModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-start justify-center p-6 pt-20 z-[60] animate-in fade-in duration-300">
                    <div className="bg-slate-950 w-full max-w-xl rounded-[3rem] shadow-2xl border border-white/10 overflow-hidden">
                        <div className="p-12">
                            <h3 className="text-3xl font-black mb-10 dark:text-white underline decoration-red-500/30 decoration-4">Meal-Off Request</h3>
                            <form onSubmit={handleSubmitOff} className="space-y-8">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">From Date</label>
                                        <input
                                            type="date"
                                            value={offRequest.fromDate}
                                            onChange={(e) => setOffRequest({ ...offRequest, fromDate: e.target.value })}
                                            className="w-full px-6 py-4 bg-white/5 rounded-2xl border-none outline-none focus:ring-2 focus:ring-red-500 transition-all font-bold text-white text-xs"
                                            required
                                        />
                                        {offRequest.fromDate && (
                                            <p className="text-[10px] font-black text-blue-500 mt-1 ml-1 animate-fade-in">Selected: {formatDate(offRequest.fromDate)}</p>
                                        )}
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">To Date</label>
                                        <input
                                            type="date"
                                            value={offRequest.toDate}
                                            onChange={(e) => setOffRequest({ ...offRequest, toDate: e.target.value })}
                                            className="w-full px-6 py-4 bg-gray-50 dark:bg-white/5 rounded-2xl border-none outline-none focus:ring-2 focus:ring-red-500 transition-all font-bold"
                                            required
                                        />
                                        {offRequest.toDate && (
                                            <p className="text-[10px] font-black text-blue-500 mt-1 ml-1 animate-fade-in">Selected: {formatDate(offRequest.toDate)}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Reason for Leave</label>
                                    <textarea
                                        value={offRequest.reason}
                                        onChange={(e) => setOffRequest({ ...offRequest, reason: e.target.value })}
                                        className="w-full px-6 py-4 bg-white/5 rounded-2xl border-none outline-none focus:ring-2 focus:ring-red-500 transition-all font-bold text-white"
                                        rows={4}
                                        placeholder="Explain why you need to pause your meals..."
                                        required
                                    ></textarea>
                                </div>
                                <div className="flex gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowOffModal(false)}
                                        className="flex-1 py-5 bg-white/10 text-gray-400 font-black rounded-2xl uppercase tracking-widest text-xs"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="flex-1 py-5 bg-red-600 hover:bg-red-700 text-white font-black rounded-2xl uppercase tracking-widest text-xs shadow-xl shadow-red-500/20 active:scale-95 transition-all"
                                    >
                                        {isSubmitting ? 'Sending...' : 'Authorize Request'}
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
