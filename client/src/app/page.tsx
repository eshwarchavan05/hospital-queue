'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorMsg = searchParams.get('error') === 'unauthorized' ? 'Unauthorized access' : '';

  useEffect(() => {
    if (errorMsg) {
      setTimeout(() => {
        router.replace('/');
      }, 5000);
    }
  }, [errorMsg, router]);

  const handleRoleClick = (role: 'patient' | 'receptionist' | 'doctor') => {
    if (role === 'patient') {
      router.push('/book');
      return;
    }
    router.push(`/login?role=${role}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 relative overflow-hidden">

        {/* Subtle background decoration */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-100/40 blur-3xl mix-blend-multiply pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] rounded-full bg-emerald-100/40 blur-3xl mix-blend-multiply pointer-events-none" />

        <div className="max-w-4xl mx-auto w-full z-10 relative">

          <div className="mb-16 text-center md:text-left flex flex-col md:flex-row items-center md:justify-between gap-8">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold mb-6 uppercase tracking-wider shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="ping-slow absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-500" />
                </span>
                Live Queue Optimization
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
                Empowering<br /><span className="text-indigo-600">Smart Hospitals.</span>
              </h1>
              <p className="mt-5 text-lg text-slate-600 leading-relaxed font-medium max-w-lg">
                Seamless real-time token management for patients.
                Focused workflows for doctors. Zero waiting room chaos.
              </p>
            </div>
            {errorMsg && (
              <div className="mt-4 md:mt-0 p-4 border-l-4 border-rose-500 bg-rose-50 text-rose-700 font-medium text-sm shadow-sm rounded-r-lg inline-flex items-center gap-3">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><path d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                {errorMsg}
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-3 gap-6">

            {/* Patient Card */}
            <div
              onClick={() => handleRoleClick('patient')}
              className="group cursor-pointer bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-indigo-300 transition-all duration-300 relative overflow-hidden flex flex-col"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300 shadow-sm border border-blue-100">
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">Patient Portal</h2>
              <p className="text-sm font-medium text-slate-500 mb-8 leading-relaxed">Book appointments, receive your token, and monitor the live queue.</p>

              <div className="mt-auto pt-4 border-t border-slate-100 items-center justify-between flex">
                <span className="text-sm font-bold text-slate-700 group-hover:text-blue-600 transition-colors">Enter Portal</span>
                <svg className="text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </div>
            </div>

            {/* Receptionist Card */}
            <div
              onClick={() => handleRoleClick('receptionist')}
              className="group cursor-pointer bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-indigo-300 transition-all duration-300 relative overflow-hidden flex flex-col"
            >
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300 shadow-sm border border-indigo-100">
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">Receptionist</h2>
              <p className="text-sm font-medium text-slate-500 mb-8 leading-relaxed">Manage walk-ins and oversee the macroscopic queue status effortlessly.</p>

              <div className="mt-auto pt-4 border-t border-slate-100 items-center justify-between flex">
                <span className="text-sm font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">Staff Login</span>
                <svg className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </div>
            </div>

            {/* Doctor Card */}
            <div
              onClick={() => handleRoleClick('doctor')}
              className="group cursor-pointer bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-emerald-300 transition-all duration-300 relative overflow-hidden flex flex-col"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300 shadow-sm border border-emerald-100">
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">Doctor Panel</h2>
              <p className="text-sm font-medium text-slate-500 mb-8 leading-relaxed">Focused interface for calling patients and completing consultations.</p>

              <div className="mt-auto pt-4 border-t border-slate-100 items-center justify-between flex">
                <span className="text-sm font-bold text-slate-700 group-hover:text-emerald-600 transition-colors">Provider Login</span>
                <svg className="text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </div>
            </div>

          </div>
        </div>
      </main>

      <style jsx global>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .ping-slow { animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite; }
      `}</style>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div></div>}>
      <HomeContent />
    </Suspense>
  );
}
