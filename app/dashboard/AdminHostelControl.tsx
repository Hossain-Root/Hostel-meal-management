'use client';

import { useState } from 'react';

export default function AdminHostelControl() {
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState<any>(null);

    const handleClosure = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        
        const formData = new FormData(e.currentTarget);
        const body = Object.fromEntries(formData);

        const Swal = (await import('sweetalert2')).default;
        const withReactContent = (await import('sweetalert2-react-content')).default;
        const MySwal = withReactContent(Swal);

        const confirm = await MySwal.fire({
            title: <span className="text-white">Confirm Global Shutdown?</span>,
            text: `This will turn off ALL meals for ALL active students from ${body.fromDate} to ${body.toDate}. This action is irreversible for the ledger.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, Close Hostel',
            cancelButtonText: 'Abort',
            background: '#0a0a0a',
            color: '#fff',
            customClass: {
                popup: 'rounded-[2rem] border border-white/10',
                confirmButton: 'bg-rose-600 px-8 py-3 rounded-xl font-black uppercase tracking-widest text-[10px]',
                cancelButton: 'bg-white/5 px-8 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] text-gray-400'
            }
        });

        if (confirm.isConfirmed) {
            setSubmitting(true);
            try {
                const res = await fetch('/api/admin/hostel/closure', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(body)
                });
                const data = await res.json();
                
                if (data.success) {
                    setResult(data);
                    // Dispatch event for AdminStats to refresh
                    window.dispatchEvent(new CustomEvent('refresh-stats'));
                    
                    MySwal.fire({
                        title: 'Operation Successful',
                        text: data.message,
                        icon: 'success',
                        background: '#0a0a0a',
                        color: '#fff',
                        timer: 4000,
                        showConfirmButton: false
                    });
                } else {
                    MySwal.fire('Error', data.error || 'Operation failed', 'error');
                }
            } catch (err) {
                MySwal.fire('Network Error', 'Failed to communicate with the authorization server.', 'error');
            } finally {
                setSubmitting(false);
            }
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-20">
            {/* Header Description */}
            <div className="text-center space-y-4">
                <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-2">Hostel <span className="text-blue-500">Control Center</span></h2>
                <p className="text-gray-400 text-sm font-bold max-w-xl mx-auto uppercase tracking-widest leading-loose">
                    Global management tools for hostel-wide meal overrides and systematic shutdowns. Use with extreme caution.
                </p>
            </div>

            {/* Closure Card */}
            <div className="glass-card p-12 rounded-[3.5rem] border border-white/5 shadow-2xl bg-slate-900/50 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-rose-600/5 rounded-bl-full pointer-events-none transition-all duration-700 group-hover:scale-110" />
                <div className="relative z-10 space-y-10">
                    <div className="flex items-center gap-4 border-b border-white/5 pb-8">
                        <div className="w-14 h-14 bg-rose-600/10 rounded-2xl flex items-center justify-center text-rose-500 shadow-lg shadow-rose-600/20">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-white">Temporary Closure / Off-Session</h3>
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Turns off ALL meals for ALL students for a specified range</p>
                        </div>
                    </div>

                    <form className="space-y-10" onSubmit={handleClosure}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase tracking-widest text-blue-500 ml-1">Shutdown Start Date</label>
                                <input name="fromDate" type="date" required className="w-full px-8 py-5 rounded-2xl bg-white/5 border border-transparent focus:border-blue-500 transition-all font-black text-lg outline-none text-white focus:bg-white/10" />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase tracking-widest text-blue-500 ml-1">Shutdown End Date</label>
                                <input name="toDate" type="date" required className="w-full px-8 py-5 rounded-2xl bg-white/5 border border-transparent focus:border-blue-500 transition-all font-black text-lg outline-none text-white focus:bg-white/10" />
                            </div>
                        </div>

                        <div className="p-6 bg-rose-600/5 rounded-2xl border border-rose-600/10">
                            <p className="text-[10px] text-rose-500 font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2"/></svg>
                                Operational Alert
                            </p>
                            <p className="text-xs text-gray-400 leading-relaxed font-medium">
                                Executing this command will override all existing individual student meal plans. Typical use cases include semester breaks, holidays, or emergency maintenance periods.
                            </p>
                        </div>

                        <button 
                            type="submit" 
                            disabled={submitting}
                            className="w-full py-6 bg-gradient-to-r from-rose-600 to-rose-700 text-white font-black rounded-2xl shadow-xl shadow-rose-600/20 active:scale-[0.98] transition-all uppercase tracking-widest text-xs disabled:opacity-50"
                        >
                            {submitting ? 'Authenticating System Protocol...' : 'Authorize Global Meal Override'}
                        </button>
                    </form>

                    {result && (
                        <div className="p-8 bg-blue-600/5 rounded-3xl border border-blue-500/10 text-center space-y-2 animate-bounce-short">
                            <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] mb-1">System Log</p>
                            <p className="text-sm font-bold text-white leading-relaxed">{result.message}</p>
                            <p className="text-[10px] font-bold text-gray-500 uppercase">Audit Records: {result.affectedRecords} Updates Logged</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Tips Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
                <div className="p-8 rounded-[2.5rem] bg-slate-900/30 border border-white/5 flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-500 flex items-center justify-center font-black">?</div>
                    <div>
                        <h4 className="text-sm font-black text-white mb-1 uppercase tracking-wider">How to Revert?</h4>
                        <p className="text-xs text-gray-500 leading-relaxed">System-wide overrides are final. For individual changes after a global shutdown, gunakan the Millennium Off Request panel or manage students manually.</p>
                    </div>
                </div>
                <div className="p-8 rounded-[2.5rem] bg-slate-900/30 border border-white/5 flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white/5 text-gray-400 flex items-center justify-center font-black">i</div>
                    <div>
                        <h4 className="text-sm font-black text-white mb-1 uppercase tracking-wider">Historical Data</h4>
                        <p className="text-xs text-gray-500 leading-relaxed">All global overrides are logged in the master audit ledger for end-of-month reporting purposes.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
