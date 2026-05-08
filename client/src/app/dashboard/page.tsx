'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { AnalyticsData, QueueResponse } from '@/types';
import { StatCard } from '@/components/ui/StatCard';
import { DepartmentBadge } from '@/components/ui/DepartmentBadge';

export default function DashboardOverview() {
    const [stats, setStats] = useState<AnalyticsData | null>(null);
    const [queueData, setQueueData] = useState<QueueResponse | null>(null);

    useEffect(() => {
        // Fetch overview data
        api.getAnalytics().then(setStats).catch(console.error);
        api.getQueue().then(setQueueData).catch(console.error);
    }, []);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Hospital Overview</h1>
                <p className="text-slate-500 mt-1">A quick glance at today's activity.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <StatCard
                    label="Total Patients Today"
                    value={stats?.totalToday?.toString() || '0'}
                    sub={`${queueData?.waiting.length || 0} waiting right now`}
                />
                <StatCard
                    label="Average Wait Time"
                    value={`${stats?.avgWaitTime || 0} min`}
                />
                <StatCard
                    label="Emergency Cases"
                    value={stats?.emergenciesToday?.toString() || '0'}
                    sub="Requires immediate attention"
                    accent
                />
                <StatCard
                    label="Completed Consults"
                    value={stats?.completedToday?.toString() || '0'}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h2 className="text-lg font-semibold text-slate-800 mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <Link href="/dashboard/queue" className="p-4 border border-slate-100 rounded-lg hover:border-indigo-300 hover:shadow-md transition-all flex flex-col gap-2 group">
                            <div className="text-indigo-600 bg-indigo-50 p-2 rounded-lg w-10 h-10 flex items-center justify-center group-hover:scale-105 transition-transform">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                </svg>
                            </div>
                            <span className="font-medium text-slate-700">Manage Queue</span>
                        </Link>
                        <Link href="/dashboard/doctors" className="p-4 border border-slate-100 rounded-lg hover:border-indigo-300 hover:shadow-md transition-all flex flex-col gap-2 group">
                            <div className="text-emerald-600 bg-emerald-50 p-2 rounded-lg w-10 h-10 flex items-center justify-center group-hover:scale-105 transition-transform">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <span className="font-medium text-slate-700">Doctor Panel</span>
                        </Link>
                        <Link href="/dashboard/ai" className="p-4 border border-slate-100 rounded-lg hover:border-indigo-300 hover:shadow-md transition-all flex flex-col gap-2 group">
                            <div className="text-purple-600 bg-purple-50 p-2 rounded-lg w-10 h-10 flex items-center justify-center group-hover:scale-105 transition-transform">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                            <span className="font-medium text-slate-700">Ask AI Assistant</span>
                        </Link>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h2 className="text-lg font-semibold text-slate-800 mb-4">Current Queue Status</h2>
                    {queueData?.waiting.slice(0, 4).map(patient => (
                        <div key={patient._id} className="flex justify-between items-center py-3 border-b border-slate-50 last:border-0">
                            <div>
                                <p className="font-medium text-slate-700">{patient.name}</p>
                                <p className="text-xs text-slate-500">Token: <span className="font-bold">{patient.token}</span></p>
                            </div>
                            <DepartmentBadge department={patient.department} />
                        </div>
                    ))}
                    {(!queueData?.waiting || queueData.waiting.length === 0) && (
                        <p className="text-slate-500 text-sm italic">No patients in queue</p>
                    )}
                </div>
            </div>
        </div>
    );
}
