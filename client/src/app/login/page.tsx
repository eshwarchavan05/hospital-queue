'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';

function LoginContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const roleParams = searchParams.get('role');

    // Valid roles: 'receptionist', 'doctor'
    const isDoctor = roleParams === 'doctor';
    const roleLabel = isDoctor ? 'Doctor' : 'Receptionist';
    const roleName = isDoctor ? 'doctor' : 'receptionist';

    const [accessKey, setAccessKey] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const handleKeySubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');

        if (roleName === 'receptionist') {
            if (accessKey === 'staff123') {
                localStorage.setItem('role', 'receptionist');
                router.push('/dashboard/queue');
            } else {
                setErrorMsg('Invalid access key for Reception');
            }
        } else if (roleName === 'doctor') {
            if (accessKey === 'doc123') {
                localStorage.setItem('role', 'doctor');
                router.push('/dashboard/doctors');
            } else {
                setErrorMsg('Invalid access key for Doctor Panel');
            }
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            <Navbar />
            <main className="flex-1 flex items-center justify-center p-6 relative overflow-hidden">

                {/* Subtle background decoration */}
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-100/40 blur-3xl mix-blend-multiply pointer-events-none" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] rounded-full bg-emerald-100/40 blur-3xl mix-blend-multiply pointer-events-none" />

                <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100 relative z-10 animate-slide-up">
                    <div className="p-8 border-b border-slate-100 flex items-center justify-center bg-slate-50/50 flex-col gap-3">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm border ${isDoctor ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-indigo-50 text-indigo-600 border-indigo-100'}`}>
                            {isDoctor ? (
                                <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                            ) : (
                                <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                            )}
                        </div>
                        <h2 className="font-extrabold text-slate-800 text-2xl">{roleLabel} Login</h2>
                    </div>

                    <form onSubmit={handleKeySubmit} className="p-8 bg-white">
                        <p className="text-sm font-medium text-slate-500 mb-6 leading-relaxed text-center">
                            Please enter your secure access PIN to enter the <span className="font-bold text-slate-800">{roleLabel} Panel</span>.
                        </p>

                        <div className="mb-8">
                            <label className="text-xs font-bold text-slate-600 uppercase tracking-widest mb-2 block text-center">Access Key / PIN</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={accessKey}
                                onChange={(e) => setAccessKey(e.target.value)}
                                className="w-full px-5 py-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 transition-all text-slate-800 font-bold tracking-widest text-center text-lg"
                                autoFocus
                            />
                        </div>

                        {errorMsg && (
                            <div className="mb-6 text-sm font-bold text-rose-600 flex items-center justify-center gap-1.5 animate-fade-in bg-rose-50 p-4 rounded-xl border border-rose-100">
                                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {errorMsg}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="w-full py-4 rounded-xl bg-slate-900 border-2 border-transparent hover:bg-slate-800 text-white font-bold transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.98] active:translate-y-0 flex items-center justify-center gap-2 text-lg"
                        >
                            Verify & Secure Login
                        </button>
                        <p className="mt-5 text-center text-xs font-medium text-slate-400">
                            Only authorized hospital personnel can access this area.
                        </p>
                    </form>
                </div>
            </main>

            <style jsx global>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(15px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out; }
        .animate-slide-up { animation: slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
      `}</style>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div></div>}>
            <LoginContent />
        </Suspense>
    );
}
