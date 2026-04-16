'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

export default function AdmissionPage() {
    const [formData, setFormData] = useState({
        name: '',
        roll: '',
        room: '',
        session: '',
        email: '',
        password: '',
        mobile: '',
    });
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value;
        if (e.target.name === 'mobile') {
            // Strip any non-numeric characters for mobile numbers
            value = value.replace(/\D/g, '');
        }
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            console.log(formData, 'data gece Db te');
            const res = await fetch('/api/students/admission', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (data.success) {
                await MySwal.fire({
                    title: <strong className="text-2xl text-white">Application Received!</strong>,
                    html: (
                        <div className="text-left space-y-4 p-6 bg-slate-900/50 rounded-2xl border border-white/10">
                            <p className="font-bold text-blue-400">Next Steps:</p>
                            <ul className="text-sm list-disc list-inside space-y-2 text-gray-300">
                                <li>Admin will review your application.</li>
                                <li>You will be notified once approved.</li>
                                <li>After approval, you can log in with your email/roll and password.</li>
                            </ul>
                        </div>
                    ),
                    icon: 'success',
                    background: '#0a0a0a',
                    color: '#ffffff',
                    confirmButtonText: 'Got it, Back to Login',
                    confirmButtonColor: '#2563eb',
                    customClass: {
                        popup: 'rounded-[2.5rem] border border-white/10 shadow-2xl',
                        confirmButton: 'rounded-xl px-8 py-3 font-bold uppercase tracking-widest text-xs'
                    }
                });
                router.push('/login');
            } else {
                // Determine the best error message to show
                let errorTitle = 'Submission Failed';
                let errorMessage = data.error || 'Something went wrong during submission.';

                if (data.details) {
                    errorTitle = 'Validation Error';
                    // Flatten Zod field errors into a readable string
                    const formattedDetails = Object.entries(data.details)
                        .map(([field, errors]) => `• ${field.toUpperCase()}: ${(errors as string[]).join(', ')}`)
                        .join('\n');
                    errorMessage = formattedDetails;
                } else if (res.status === 409) {
                    errorTitle = 'Already Registered';
                }

                MySwal.fire({
                    title: <span className="text-xl font-black text-white">{errorTitle}</span>,
                    text: errorMessage,
                    icon: 'error',
                    background: '#0a0a0a',
                    color: '#ffffff',
                    confirmButtonColor: '#ef4444',
                    customClass: {
                        popup: 'rounded-[2rem] border border-white/10 p-8 shadow-2xl text-gray-400'
                    }
                });
            }
        } catch (err) {
            MySwal.fire({
                title: <span className="text-white">Error</span>,
                text: 'An unexpected error occurred.',
                icon: 'error',
                background: '#0a0a0a',
                color: '#ffffff',
                customClass: { popup: 'rounded-2xl border border-white/10' }
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-6">
            <div className="max-w-xl w-full glass-card p-10 rounded-3xl shadow-2xl animate-fade-in border border-white/20 dark:border-white/5">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-extrabold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        Student Admission
                    </h1>
                    <p className="mt-2 text-gray-500 font-medium">Join the Hostel Meal Management System</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 tracking-widest uppercase px-1">Full Name</label>
                            <input name="name" value={formData.name} onChange={handleChange} required className="w-full px-5 py-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 focus:ring-2 focus:ring-blue-500 font-sans shadow-sm" placeholder="John Doe" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 tracking-widest uppercase px-1">Roll Number</label>
                            <input name="roll" value={formData.roll} onChange={handleChange} required className="w-full px-5 py-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 focus:ring-2 focus:ring-blue-500 font-sans shadow-sm" placeholder="202401" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 tracking-widest uppercase px-1">Session</label>
                            <input name="session" value={formData.session} onChange={handleChange} required className="w-full px-5 py-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 focus:ring-2 focus:ring-blue-500 font-sans shadow-sm" placeholder="2023-24" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 tracking-widest uppercase px-1">Email Address</label>
                            <input name="email" type="email" value={formData.email} onChange={handleChange} required className="w-full px-5 py-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 focus:ring-2 focus:ring-blue-500 font-sans shadow-sm" placeholder="john@example.com" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 tracking-widest uppercase px-1">Mobile</label>
                            <input name="mobile" value={formData.mobile} onChange={handleChange} required className="w-full px-5 py-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 focus:ring-2 focus:ring-blue-500 font-sans shadow-sm" placeholder="017xxxxxxxx" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 tracking-widest uppercase px-1">Room No.</label>
                            <input name="room" value={formData.room} onChange={handleChange} required className="w-full px-5 py-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 focus:ring-2 focus:ring-blue-500 font-sans shadow-sm" placeholder="B102" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 tracking-widest uppercase px-1">Password</label>
                        <input name="password" type="password" value={formData.password} onChange={handleChange} required className="w-full px-5 py-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 focus:ring-2 focus:ring-blue-500 font-sans shadow-sm" placeholder="******" />
                    </div>


                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-2xl shadow-xl shadow-blue-500/20 active:scale-[0.98] transition-all disabled:opacity-50 mt-4 flex items-center justify-center gap-2"
                    >
                        {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Apply for Admission'}
                    </button>
                </form>

                <div className="mt-10 text-center">
                    <p className="text-sm font-medium text-gray-500">Already applied? <span onClick={() => router.push('/login')} className="text-blue-600 font-bold hover:underline cursor-pointer transition-all">Back to Login</span></p>
                </div>
            </div>
        </div>
    );
}
