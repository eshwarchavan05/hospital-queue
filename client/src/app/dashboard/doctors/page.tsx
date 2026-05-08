'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { useSocket } from '@/lib/useSocket';
import { Patient, Doctor, QueueResponse } from '@/types';
import { PatientCard } from '@/components/queue/PatientCard';
import { DepartmentBadge } from '@/components/ui/DepartmentBadge';
import { showToast, ToastContainer } from '@/components/ui/Toast';

const DEPARTMENTS = ['General', 'Cardiology', 'Orthopedics', 'ENT'];

function DoctorContent() {
    const searchParams = useSearchParams();
    const accessKey = searchParams.get('key');

    // Redirect if unauthorized
    if (typeof window !== 'undefined' && accessKey !== 'doc123') {
        window.location.href = '/?error=unauthorized';
        return null;
    }

    const [department, setDepartment] = useState('General');
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
    const [queue, setQueue] = useState<QueueResponse | null>(null);
    const [callLoading, setCallLoading] = useState(false);
    const [completeLoading, setCompleteLoading] = useState(false);
    const { socket } = useSocket();

    const fetchDoctors = useCallback(async () => {
        try {
            let docs = await api.getDoctors();
            if (docs.length === 0) {
                await api.seedDoctors();
                docs = await api.getDoctors();
            }
            setDoctors(docs);
        } catch { }
    }, []);

    const fetchQueue = useCallback(async () => {
        try {
            const data = await api.getQueue(department);
            setQueue(data);
        } catch { }
    }, [department]);

    useEffect(() => { fetchDoctors(); }, [fetchDoctors]);
    useEffect(() => { fetchQueue(); }, [fetchQueue]);

    useEffect(() => {
        if (!socket) return;
        const handler = (data: QueueResponse) => setQueue(data);
        socket.on('queueUpdated', handler);
        // Notification for near-empty queue
        socket.on('queueUpdated', (data: QueueResponse) => {
            if (data.stats?.waiting === 3) showToast('warning', 'Queue Alert', 'Only 3 patients remaining in queue.');
            if (data.stats?.waiting === 0) showToast('info', 'Queue Empty', 'No more patients waiting in this department.');
        });
        return () => { socket.off('queueUpdated', handler); };
    }, [socket]);

    const deptDoctors = doctors.filter(d => d.department === department);
    const activePatient = queue?.active?.find(p => p.department === department) || null;
    const waitingPatients = queue?.waiting?.filter(p => p.department === department) || [];

    const handleCallNext = async () => {
        setCallLoading(true);
        try {
            await api.callNext(department, selectedDoctor?._id);
            showToast('success', 'Patient Called', `Next patient in ${department} has been called.`);
            await fetchQueue();
        } catch (err: any) {
            showToast('error', 'Cannot Call', err.message || 'Failed to call next patient.');
        } finally { setCallLoading(false); }
    };

    const handleComplete = async () => {
        if (!activePatient) return;
        setCompleteLoading(true);
        try {
            await api.completePatient(activePatient._id);
            showToast('success', 'Consultation Complete', `${activePatient.name} has been marked as completed.`);
            await fetchQueue();
        } catch (err: any) {
            showToast('error', 'Error', err.message);
        } finally { setCompleteLoading(false); }
    };

    return (
        <div className="w-full">
            <ToastContainer />
            

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
                    <div className="flex-1">
                        <h1 className="text-xl font-black text-slate-900">Doctor Workspace</h1>
                        <p className="text-sm text-slate-500 font-medium">Real-time patient management</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {DEPARTMENTS.map(d => (
                            <button key={d} onClick={() => setDepartment(d)}
                                className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${department === d ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                                    }`}
                            >{d}</button>
                        ))}
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Left: Controls */}
                    <div className="space-y-4">
                        {/* Doctor Selector */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                            <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">Doctor</p>
                            {deptDoctors.length === 0 ? (
                                <p className="text-sm text-slate-400 font-medium">No doctors in {department}</p>
                            ) : (
                                <div className="space-y-2">
                                    {deptDoctors.map(doc => (
                                        <button key={doc._id} onClick={() => setSelectedDoctor(doc)}
                                            className={`w-full text-left px-3 py-3 rounded-xl border transition-all text-sm ${selectedDoctor?._id === doc._id
                                                ? 'border-slate-900 bg-slate-900 text-white'
                                                : 'border-slate-200 hover:border-slate-400 text-slate-700'
                                                }`}
                                        >
                                            <p className="font-bold">{doc.name}</p>
                                            <p className={`text-xs mt-0.5 ${selectedDoctor?._id === doc._id ? 'text-slate-300' : 'text-slate-400'}`}>{doc.specialty || doc.department}</p>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Queue Stats */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                            <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">Queue Status</p>
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { label: 'Waiting', val: waitingPatients.length, color: 'text-amber-600' },
                                    { label: 'Active', val: activePatient ? 1 : 0, color: 'text-emerald-600' },
                                    { label: 'Completed', val: queue?.stats?.completed || 0, color: 'text-blue-600' },
                                    { label: 'Skipped', val: queue?.stats?.skipped || 0, color: 'text-slate-500' },
                                ].map(s => (
                                    <div key={s.label} className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                                        <p className={`text-2xl font-black ${s.color}`}>{s.val}</p>
                                        <p className="text-xs text-slate-400 font-semibold">{s.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <button
                            onClick={handleCallNext}
                            disabled={callLoading || !!activePatient}
                            className="w-full py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {callLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Calling...
                                </span>
                            ) : activePatient ? 'Complete Current First' : 'Call Next Patient →'}
                        </button>

                        {activePatient && (
                            <button
                                onClick={handleComplete}
                                disabled={completeLoading}
                                className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black shadow-md hover:shadow-lg transition-all disabled:opacity-60"
                            >
                                {completeLoading ? 'Completing...' : '✓ Mark as Completed'}
                            </button>
                        )}
                    </div>

                    {/* Center: Now Serving */}
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
                                <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" /></span>
                                Now Serving
                            </p>
                            {activePatient ? (
                                <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-6 shadow-sm">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <p className="text-2xl font-black text-emerald-900">{activePatient.name}</p>
                                            <p className="text-emerald-700 font-medium text-sm">Age {activePatient.age}</p>
                                        </div>
                                        <span className="font-mono font-black text-2xl text-emerald-800 bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-200">
                                            {activePatient.token || `#${activePatient.tokenNumber}`}
                                        </span>
                                    </div>
                                    {activePatient.symptoms && (
                                        <p className="text-sm text-emerald-800 bg-white/60 rounded-xl px-3 py-2 mb-3 border border-emerald-100 leading-relaxed">
                                            <span className="font-bold">Symptoms: </span>{activePatient.symptoms}
                                        </p>
                                    )}
                                    {activePatient.emergency && (
                                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-red-100 text-red-700 border border-red-200">🚨 Emergency</span>
                                    )}
                                    {/* Visit history */}
                                    {activePatient.visitHistory && activePatient.visitHistory.length > 0 && (
                                        <div className="mt-4 pt-3 border-t border-emerald-200">
                                            <p className="text-xs font-bold text-emerald-700 mb-2 uppercase tracking-wide">Previous Visits</p>
                                            <div className="space-y-1">
                                                {activePatient.visitHistory.slice(-3).reverse().map((v, i) => (
                                                    <div key={i} className="flex items-center justify-between text-xs text-emerald-700 bg-white/50 px-2 py-1 rounded-lg">
                                                        <span className="font-semibold">{v.token} · {v.department}</span>
                                                        <span className="text-emerald-600">{new Date(v.date).toLocaleDateString()}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center">
                                    <p className="text-slate-400 font-bold">No active patient</p>
                                    <p className="text-xs text-slate-300 mt-1 font-medium">Click "Call Next Patient" to begin</p>
                                </div>
                            )}
                        </div>

                        {/* Next up preview */}
                        {waitingPatients[0] && !activePatient && (
                            <div>
                                <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Up Next</p>
                                <PatientCard patient={waitingPatients[0]} showWaitTime={false} />
                            </div>
                        )}
                    </div>

                    {/* Right: Waiting List */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-xs font-black uppercase tracking-widest text-slate-400">Waiting Queue</p>
                            <span className="text-xs font-bold text-slate-500">{waitingPatients.length} patients</span>
                        </div>
                        <div className="space-y-3 max-h-[600px] overflow-y-auto">
                            {waitingPatients.length === 0 && (
                                <div className="text-center py-10 text-slate-400 font-semibold text-sm border-2 border-dashed border-slate-200 rounded-2xl">No patients waiting</div>
                            )}
                            {waitingPatients.map((patient, i) => (
                                <PatientCard key={patient._id} patient={patient} rank={i + 1} showWaitTime />
                            ))}
                        </div>
                    </div>
                </div>
            
        </div>
    );
}

export default function DoctorPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>}>
            <DoctorContent />
        </Suspense>
    );
}
