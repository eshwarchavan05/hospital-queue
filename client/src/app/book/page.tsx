'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { TriageResult } from '@/types';
import { Navbar } from '@/components/layout/Navbar';
import { DepartmentBadge } from '@/components/ui/DepartmentBadge';

const DEPARTMENTS = ['General', 'Cardiology', 'Orthopedics', 'ENT'];

const URGENCY_COLORS = {
  Emergency: 'bg-red-50 border-red-300 text-red-800',
  Urgent: 'bg-amber-50 border-amber-300 text-amber-800',
  Normal: 'bg-emerald-50 border-emerald-300 text-emerald-800',
};

export default function BookPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '', age: '', department: 'General', symptoms: '', emergency: false, isFollowUp: false,
  });
  const [triage, setTriage] = useState<TriageResult | null>(null);
  const [triageLoading, setTriageLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState<any>(null);
  const [error, setError] = useState('');

  // AI triage — debounced
  useEffect(() => {
    if (!form.symptoms || form.symptoms.length < 5) { setTriage(null); return; }
    const t = setTimeout(async () => {
      setTriageLoading(true);
      try {
        const result = await api.triageSymptoms(form.symptoms);
        setTriage(result);
        // Auto-suggest department, but don't force it
      } catch { }
      finally { setTriageLoading(false); }
    }, 700);
    return () => clearTimeout(t);
  }, [form.symptoms]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.bookPatient(form);
      setSubmitted(data);
    } catch (err: any) {
      setError(err.message || 'Failed to book. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-8 text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-emerald-200">
              <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-emerald-600" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-1">You're Registered!</h2>
            <p className="text-slate-500 font-medium mb-6 text-sm">Your token has been assigned</p>

            <div className="bg-slate-900 rounded-2xl p-6 mb-6">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-2">Your Token</p>
              <p className="text-5xl font-black font-mono text-white">{submitted.token}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-1">Position</p>
                <p className="text-2xl font-black text-slate-800">#{submitted.position}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-1">Est. Wait</p>
                <p className="text-2xl font-black text-slate-800">{submitted.waitTimeMinutes}m</p>
              </div>
            </div>

            <div className="flex justify-center mb-6">
              <DepartmentBadge department={submitted.patient.department} size="md" />
            </div>

            {submitted.triage && (
              <div className={`rounded-xl border p-4 mb-6 text-left ${URGENCY_COLORS[submitted.triage.urgency as keyof typeof URGENCY_COLORS]}`}>
                <p className="font-bold text-sm mb-1">🤖 AI Routing: {submitted.triage.urgency}</p>
                <p className="text-xs leading-relaxed">{submitted.triage.reasoning}</p>
              </div>
            )}

            <p className="text-xs text-slate-400 mb-4 font-medium">{submitted.message}</p>

            <div className="flex gap-3">
              <button onClick={() => router.push('/queue')} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition-all">
                View Queue
              </button>
              <button onClick={() => { setSubmitted(null); setForm({ name: '', age: '', department: 'General', symptoms: '', emergency: false, isFollowUp: false }); setTriage(null); }}
                className="flex-1 py-3 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-all">
                Book Another
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-start justify-center p-6 pt-10">
        <div className="max-w-lg w-full">
          <div className="mb-8">
            <h1 className="text-2xl font-black text-slate-900 mb-1">Book Appointment</h1>
            <p className="text-sm text-slate-500 font-medium">Register and join the queue instantly.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name & Age */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 block">Full Name</label>
                <input
                  type="text" required value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Patient name"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 block">Age</label>
                <input
                  type="number" required min={0} max={150} value={form.age}
                  onChange={e => setForm({ ...form, age: e.target.value })}
                  placeholder="Age"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all text-sm"
                />
              </div>
            </div>

            {/* Symptoms (AI-powered) */}
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 block flex items-center gap-2">
                Symptoms
                {triageLoading && <span className="text-blue-500 text-[10px] animate-pulse font-semibold normal-case">AI analyzing...</span>}
              </label>
              <textarea
                rows={3} value={form.symptoms}
                onChange={e => setForm({ ...form, symptoms: e.target.value })}
                placeholder="Describe symptoms (e.g. chest pain, ear ache, knee pain...)"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all resize-none text-sm"
              />
              {/* AI Triage Card */}
              {triage && !triageLoading && (
                <div className={`mt-2 rounded-xl border p-3 flex items-start gap-3 ${URGENCY_COLORS[triage.urgency as keyof typeof URGENCY_COLORS]}`}>
                  <span className="text-base flex-shrink-0">🤖</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm">Suggested: {triage.suggestedDepartment}</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${URGENCY_COLORS[triage.urgency as keyof typeof URGENCY_COLORS]}`}>
                        {triage.urgency}
                      </span>
                      <span className="text-xs font-semibold opacity-70">{triage.confidence}% confidence</span>
                    </div>
                    <p className="text-xs mt-1 opacity-80 leading-relaxed">{triage.reasoning}</p>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, department: triage.suggestedDepartment })}
                      className="mt-2 text-xs font-bold underline opacity-80 hover:opacity-100"
                    >
                      Apply suggestion →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Department */}
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 block">Department</label>
              <div className="flex flex-wrap gap-2">
                {DEPARTMENTS.map(d => (
                  <button
                    key={d} type="button"
                    onClick={() => setForm({ ...form, department: d })}
                    className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${form.department === d
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400 hover:text-slate-800'
                      }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Flags */}
            <div className="flex gap-4">
              {[
                { key: 'emergency', label: '🚨 Emergency', color: 'border-red-300 bg-red-50 text-red-700' },
                { key: 'isFollowUp', label: '↩ Follow-up', color: 'border-blue-300 bg-blue-50 text-blue-700' },
              ].map(f => (
                <button
                  key={f.key} type="button"
                  onClick={() => setForm({ ...form, [f.key]: !form[f.key as keyof typeof form] })}
                  className={`flex-1 py-3 rounded-xl text-sm font-bold border transition-all ${form[f.key as keyof typeof form]
                      ? f.color
                      : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                    }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm font-bold rounded-xl px-4 py-3">
                {error}
              </div>
            )}

            <button
              type="submit" disabled={loading}
              className="w-full py-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-base transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Registering...
                </span>
              ) : 'Register & Join Queue'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
