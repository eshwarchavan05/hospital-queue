'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { useSocket } from '@/lib/useSocket';
import { Patient, QueueResponse } from '@/types';
import { PatientCard } from '@/components/queue/PatientCard';
import { DepartmentBadge } from '@/components/ui/DepartmentBadge';
import { showToast, ToastContainer } from '@/components/ui/Toast';

const DEPARTMENTS = ['All', 'General', 'Cardiology', 'Orthopedics', 'ENT'];

function ReceptionContent() {
  const searchParams = useSearchParams();
  const accessKey = searchParams.get('key');

  if (typeof window !== 'undefined' && accessKey !== 'staff123') {
    window.location.href = '/?error=unauthorized';
    return null;
  }

  const [queue, setQueue] = useState<QueueResponse | null>(null);
  const [selectedDept, setSelectedDept] = useState('All');
  const [skipLoading, setSkipLoading] = useState<string | null>(null);
  const [walkIn, setWalkIn] = useState({ name: '', age: '', department: 'General', symptoms: '', emergency: false });
  const [walkInLoading, setWalkInLoading] = useState(false);
  const { socket } = useSocket();

  const fetchQueue = useCallback(async () => {
    try {
      const data = await api.getQueue();
      setQueue(data);
    } catch { }
  }, []);

  useEffect(() => { fetchQueue(); }, [fetchQueue]);

  useEffect(() => {
    if (!socket) return;
    const handler = (data: QueueResponse) => {
      setQueue(data);
      // Smart notification for threshold
      if (data.stats?.waiting === 3) showToast('warning', 'Queue Alert', 'Only 3 patients remain in the queue.');
    };
    const skipHandler = ({ patient }: { patient: Patient }) => {
      showToast('warning', 'Patient Skipped', `${patient.name} (${patient.token}) marked as no-show.`);
    };
    socket.on('queueUpdated', handler);
    socket.on('patientSkipped', skipHandler);
    return () => { socket.off('queueUpdated', handler); socket.off('patientSkipped', skipHandler); };
  }, [socket]);

  const handleSkip = async (patient: Patient) => {
    setSkipLoading(patient._id);
    try {
      await api.skipPatient(patient._id);
      showToast('success', 'Marked No-Show', `${patient.name} has been skipped.`);
      await fetchQueue();
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    } finally { setSkipLoading(null); }
  };

  const handleWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setWalkInLoading(true);
    try {
      const res = await api.bookPatient({ ...walkIn, isFollowUp: false });
      showToast('success', 'Walk-In Registered', `Token ${res.token} assigned. Est. wait: ${res.waitTimeMinutes}m`);
      setWalkIn({ name: '', age: '', department: 'General', symptoms: '', emergency: false });
      await fetchQueue();
    } catch (err: any) {
      showToast('error', 'Registration Failed', err.message);
    } finally { setWalkInLoading(false); }
  };

  const stats = queue?.stats;
  const allWaiting = queue?.waiting || [];
  const allActive = queue?.active || [];
  const filteredWaiting = selectedDept === 'All' ? allWaiting : allWaiting.filter(p => p.department === selectedDept);
  const filteredActive = selectedDept === 'All' ? allActive : allActive.filter(p => p.department === selectedDept);

  return (
    <div className="w-full">
      <ToastContainer />
      
        <div className="mb-6">
          <h1 className="text-xl font-black text-slate-900">Reception Dashboard</h1>
          <p className="text-sm text-slate-500 font-medium">Manage walk-ins and monitor all departments</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Waiting', value: stats?.waiting ?? 0, color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' },
            { label: 'Active', value: stats?.active ?? 0, color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
            { label: 'Completed', value: stats?.completed ?? 0, color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200' },
            { label: 'No-Shows', value: stats?.skipped ?? 0, color: 'text-slate-600', bg: 'bg-slate-100', border: 'border-slate-200' },
          ].map(s => (
            <div key={s.label} className={`rounded-2xl p-4 border ${s.bg} ${s.border} shadow-sm`}>
              <p className={`text-3xl font-black ${s.color}`}>{s.value}</p>
              <p className="text-xs text-slate-500 font-semibold mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Walk-In Form */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h2 className="font-bold text-slate-800 mb-4 text-sm uppercase tracking-wide">Register Walk-In</h2>
            <form onSubmit={handleWalkIn} className="space-y-3">
              <input type="text" placeholder="Patient name" required value={walkIn.name}
                onChange={e => setWalkIn({ ...walkIn, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400" />
              <input type="number" placeholder="Age" required min={0} max={150} value={walkIn.age}
                onChange={e => setWalkIn({ ...walkIn, age: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400" />
              <select value={walkIn.department} onChange={e => setWalkIn({ ...walkIn, department: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-white">
                {['General', 'Cardiology', 'Orthopedics', 'ENT'].map(d => <option key={d}>{d}</option>)}
              </select>
              <input type="text" placeholder="Symptoms (optional)" value={walkIn.symptoms}
                onChange={e => setWalkIn({ ...walkIn, symptoms: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400" />
              <button type="button"
                onClick={() => setWalkIn({ ...walkIn, emergency: !walkIn.emergency })}
                className={`w-full px-4 py-2.5 rounded-xl text-sm font-bold border transition-all ${walkIn.emergency ? 'bg-red-50 border-red-300 text-red-700' : 'border-slate-200 text-slate-500 hover:border-red-300'}`}>
                {walkIn.emergency ? '🚨 Emergency ON' : 'Mark as Emergency'}
              </button>
              <button type="submit" disabled={walkInLoading}
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-60">
                {walkInLoading ? 'Registering...' : 'Register & Assign Token'}
              </button>
            </form>
          </div>

          {/* Queue */}
          <div className="lg:col-span-2 space-y-4">
            {/* Dept Tabs */}
            <div className="flex flex-wrap gap-2">
              {DEPARTMENTS.map(d => (
                <button key={d} onClick={() => setSelectedDept(d)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${selectedDept === d ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-200 hover:border-slate-400 hover:text-slate-800'
                    }`}>{d}</button>
              ))}
            </div>

            {/* Active Patients */}
            {filteredActive.length > 0 && (
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-2">
                  <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" /></span>
                  Active
                </p>
                <div className="space-y-2">
                  {filteredActive.map(p => <PatientCard key={p._id} patient={p} />)}
                </div>
              </div>
            )}

            {/* Waiting Patients */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">Waiting</p>
                <span className="text-xs font-bold text-slate-400">{filteredWaiting.length} patients</span>
              </div>
              <div className="space-y-2">
                {filteredWaiting.length === 0 && (
                  <div className="text-center py-10 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-semibold text-sm">
                    No waiting patients {selectedDept !== 'All' && `in ${selectedDept}`}
                  </div>
                )}
                {filteredWaiting.map((patient, i) => (
                  <div key={patient._id} className="relative group">
                    <PatientCard patient={patient} rank={i + 1} showWaitTime />
                    {/* Skip button */}
                    <button
                      onClick={() => handleSkip(patient)}
                      disabled={skipLoading === patient._id}
                      className="absolute top-3 right-3 px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-red-300 hover:text-red-600 hover:bg-red-50 transition-all shadow-sm opacity-0 group-hover:opacity-100"
                    >
                      {skipLoading === patient._id ? '...' : 'No-Show'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      
    </div>
  );
}

export default function ReceptionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>}>
      <ReceptionContent />
    </Suspense>
  );
}
