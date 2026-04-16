'use client';

import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 font-sans">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] -mr-48 -mt-24 animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[100px] -ml-24 -mb-24 animate-pulse delay-1000"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 border border-white/5 shadow-sm mb-8 animate-fade-in">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            <span className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-widest">v1.0 Live Now</span>
          </div>

          <h1 className="text-5xl md:text-8xl font-black tracking-tight mb-8 animate-fade-in [animation-delay:200ms]">
            Manage Meals with <br />
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">Zero Headaches.</span>
          </h1>

          <p className="text-lg md:text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-12 leading-relaxed animate-fade-in [animation-delay:400ms]">
            The most advanced hostel meal management platform. Streamlined for admin control, transparent for student tracking.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in [animation-delay:600ms]">
            <button
              onClick={() => router.push('/admission')}
              className="w-full sm:w-auto px-10 py-5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl shadow-2xl shadow-blue-500/40 active:scale-[0.98] transition-all flex items-center justify-center gap-3 group"
            >
              <span>Join the Hostel</span>
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              onClick={() => router.push('/login')}
              className="w-full sm:w-auto px-10 py-5 bg-slate-900 border border-white/5 text-white font-black rounded-2xl shadow-xl hover:bg-slate-800 transition-all active:scale-[0.98]"
            >
              Student Portal
            </button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-slate-950/50 border-y border-white/5 font-sans">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <h3 className="text-4xl md:text-5xl font-black text-blue-600 mb-2">99%</h3>
              <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Accuracy</p>
            </div>
            <div className="text-center md:border-l border-gray-100 dark:border-white/5">
              <h3 className="text-4xl md:text-5xl font-black text-indigo-600 mb-2">0ms</h3>
              <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Latency</p>
            </div>
            <div className="text-center border-l md:border-l border-gray-100 dark:border-white/5">
              <h3 className="text-4xl md:text-5xl font-black text-purple-600 mb-2">Secure</h3>
              <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">JWT Ready</p>
            </div>
            <div className="text-center border-l md:border-l border-gray-100 dark:border-white/5">
              <h3 className="text-4xl md:text-5xl font-black text-blue-600 mb-2">Native</h3>
              <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">MongoDB</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 bg-slate-950">
        <div className="max-w-5xl mx-auto bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[3rem] p-12 md:p-20 text-center text-white relative overflow-hidden shadow-2xl shadow-blue-500/30">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-black mb-6">Want to join the hostel?</h2>
            <p className="text-blue-100 text-lg mb-10 max-w-xl mx-auto">Apply today and get a room with premium facilities and automated meal management.</p>
            <button
              onClick={() => router.push('/admission')}
              className="px-12 py-5 bg-white text-blue-600 font-black rounded-2xl shadow-xl hover:scale-[1.05] active:scale-[0.95] transition-all uppercase tracking-widest text-sm"
            >
              Apply for Admission
            </button>
          </div>
        </div>
      </section>

      <footer className="py-20 text-center border-t border-white/5 bg-slate-950">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-gray-400 text-sm font-black tracking-widest uppercase mb-4">Hostel Meal System</p>
          <p className="text-gray-500 dark:text-gray-500 font-medium">&copy; 2026 Nasirul Islam. Crafted with Antigravity.</p>
        </div>
      </footer>
    </main>
  );
}

