'use client';

import { useState, useEffect } from 'react';
import AdminHostelControl from './AdminHostelControl';

export default function AdminStats() {
    const [stats, setStats] = useState<any>(null);
    const [perMealCost, setPerMealCost] = useState<number>(0);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    const fetchStats = async () => {
        try {
            const [statsRes, settingsRes] = await Promise.all([
                fetch('/api/admin/stats'),
                fetch('/api/admin/settings')
            ]);
            const statsData = await statsRes.json();
            const settingsData = await settingsRes.json();

            if (statsData.success) setStats(statsData.stats);
            if (settingsData.success && settingsData.settings) {
                setPerMealCost(settingsData.settings.perMealCost ?? 0);
            }
        } catch (err) {
            console.error('Failed to fetch stats');
        } finally {
            setLoading(false);
        }
    };

    const handleSaveCost = async () => {
        if (perMealCost <= 0) {
            const Swal = (await import('sweetalert2')).default;
            Swal.fire({
                title: 'Invalid Amount',
                text: 'Per meal cost must be greater than zero.',
                icon: 'error',
                background: '#0a0a0a',
                color: '#ffffff'
            });
            return;
        }
        setSaving(true);
        try {
            const res = await fetch('/api/admin/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ perMealCost })
            });
            const data = await res.json();
            if (data.success) {
                const Swal = (await import('sweetalert2')).default;
                const withReactContent = (await import('sweetalert2-react-content')).default;
                const MySwal = withReactContent(Swal);
                MySwal.fire({
                    title: <span className="text-white">Settings Saved</span>,
                    text: 'Per meal cost has been updated successfully.',
                    icon: 'success',
                    background: '#0a0a0a',
                    color: '#ffffff',
                    timer: 2000,
                    showConfirmButton: false,
                    customClass: { popup: 'rounded-3xl border border-white/10' }
                });
                setIsEditing(false);
            }
        } catch (err) {
            console.error('Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    useEffect(() => {
        fetchStats();
        
        const handleRefresh = () => fetchStats();
        window.addEventListener('refresh-stats', handleRefresh);
        return () => window.removeEventListener('refresh-stats', handleRefresh);
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center p-20 text-gray-400 font-black animate-pulse uppercase tracking-widest text-xs">
            Syncing Analytics...
        </div>
    );

    const totalProjectedCost = (stats?.totalMeals || 0) * perMealCost;

    const cards = [
        { label: 'Total Students', value: stats?.students || 0, color: 'blue', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
        { label: 'Monthly Meals', value: stats?.totalMeals?.toFixed(1) || 0, color: 'blue', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
        { 
            label: 'Per Meal Cost', 
            value: perMealCost, 
            isEditable: true,
            color: 'green', 
            icon: 'M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 00-2 2z' 
        },
        { label: 'Projected Cost', value: `৳${totalProjectedCost.toFixed(2)}`, color: 'purple', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' }
    ];

    return (
        <div className="space-y-10 font-sans">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in">
                {cards.map((card, i) => (
                    <div key={i} className={`glass-card p-8 rounded-3xl border border-white/5 shadow-xl relative overflow-hidden group hover:-translate-y-1 transition-all duration-300 bg-slate-900/50 ${card.isEditable ? 'border-primary/20 bg-primary/5' : ''}`}>
                        <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform duration-500`}>
                            <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d={card.icon} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </div>
                        <div className="relative z-10 w-full">
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 truncate">{card.label}</p>
                            
                            {card.isEditable ? (
                                <div className="flex flex-col gap-3">
                                    {isEditing ? (
                                        <div className="flex items-center gap-2">
                                            <input 
                                                type="number" 
                                                step="0.01"
                                                value={perMealCost === 0 ? '' : perMealCost}
                                                onChange={(e) => setPerMealCost(e.target.value === '' ? 0 : parseFloat(e.target.value))}
                                                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-1 text-xl font-black text-white outline-none focus:border-blue-500"
                                                autoFocus
                                                placeholder="0.00"
                                            />
                                            <button 
                                                onClick={handleSaveCost}
                                                disabled={saving}
                                                className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                                            >
                                                {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-between gap-2">
                                            <h4 className="text-3xl font-black text-white">৳{perMealCost}</h4>
                                            <button 
                                                onClick={() => setIsEditing(true)}
                                                className="p-2 bg-white/5 text-gray-400 rounded-lg hover:bg-white/10 hover:text-white transition-all"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <h4 className="text-3xl font-black text-white truncate">{card.value}</h4>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* 🔥 Full Hostel Control Section Integrated */}
            <div className="pt-10 border-t border-white/5">
                <AdminHostelControl />
            </div>
        </div>
    );
}
