'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { AnalyticsData } from '@/types';
import { DepartmentBadge } from '@/components/ui/DepartmentBadge';

const STAT_CARDS = (data: AnalyticsData) => [
    { label: "Today's Patients", value: data.totalToday, icon: '👥', color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200' },
    { label: 'Completed', value: data.completedToday, icon: '✅', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
    { label: 'Emergencies', value: data.emergenciesToday, icon: '🚨', color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200' },
    { label: 'Avg Wait Time', value: `${data.avgWaitTime}m`, icon: '⏱', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' },
];

// Tiny bar chart using raw CSS
function MiniBarChart({ data }: { data: { label: string; value: number }[] }) {
    const max = Math.max(...data.map(d => d.value), 1);
    return (
        <div className="flex items-end gap-2 h-28">
            {data.map((d) => (
                <div key={d.label} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-xs font-bold text-slate-600">{d.value}</span>
                    <div
                        className="w-full rounded-t-lg bg-blue-500 transition-all duration-700"
                        style={{ height: `${Math.max(4, (d.value / max) * 80)}px` }}
                    />
                    <span className="text-[10px] text-slate-400 font-semibold text-center leading-tight">{d.label}</span>
                </div>
            ))}
        </div>
    );
}

// Tiny trend line using SVG
function SparkLine({ data }: { data: { date: string; count: number }[] }) {
    if (data.length < 2) return null;
    const max = Math.max(...data.map(d => d.count), 1);
    const w = 100, h = 40;
    const points = data.map((d, i) => {
        const x = (i / (data.length - 1)) * w;
        const y = h - (d.count / max) * (h - 4) - 2;
        return `${x},${y}`;
    }).join(' ');

    return (
        <div className="w-full">
            <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height: 56 }}>
                <polyline
                    points={points}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                {data.map((d, i) => {
                    const x = (i / (data.length - 1)) * w;
                    const y = h - (d.count / max) * (h - 4) - 2;
                    return <circle key={i} cx={x} cy={y} r="3" fill="#3b82f6" />;
                })}
            </svg>
            <div className="flex justify-between mt-1">
                {data.map((d, i) => (
                    (i === 0 || i === data.length - 1 || i === Math.floor(data.length / 2)) && (
                        <span key={i} className="text-[10px] text-slate-400 font-semibold">{d.date.split(',')[0]}</span>
                    )
                ))}
            </div>
        </div>
    );
}

export default function AnalyticsPage() {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState('');

    const fetchData = async () => {
        try {
            const d = await api.getAnalytics();
            setData(d);
            setLastUpdated(new Date().toLocaleTimeString());
        } catch {
            // silently fail
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const id = setInterval(fetchData, 30000);
        return () => clearInterval(id);
    }, []);

    return (
        <div className="w-full">
            
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900">Analytics Dashboard</h1>
                        <p className="text-sm text-slate-500 font-medium mt-1">
                            Real-time hospital operations overview
                            {lastUpdated && <span className="ml-2 text-slate-400">· Updated {lastUpdated}</span>}
                        </p>
                    </div>
                    <button
                        onClick={fetchData}
                        className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 transition-all shadow-sm"
                    >
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center h-60">
                        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                    </div>
                ) : data ? (
                    <div className="space-y-6">

                        {/* Stat Cards */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {STAT_CARDS(data).map(card => (
                                <div key={card.label} className={`rounded-2xl p-5 border ${card.bg} ${card.border} shadow-sm`}>
                                    <div className="text-2xl mb-2">{card.icon}</div>
                                    <p className={`text-3xl font-black ${card.color}`}>{card.value}</p>
                                    <p className="text-sm text-slate-500 font-semibold mt-1">{card.label}</p>
                                </div>
                            ))}
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">

                            {/* 7-Day Trend */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                                <h2 className="font-bold text-slate-800 mb-1">Patient Trend (7 Days)</h2>
                                <p className="text-xs text-slate-400 mb-4 font-medium">Registrations per day</p>
                                <SparkLine data={data.trend} />
                                <div className="mt-3 grid grid-cols-7 gap-1">
                                    {data.trend.map((d, i) => (
                                        <div key={i} className="text-center">
                                            <p className="text-xs font-bold text-slate-700">{d.count}</p>
                                            <p className="text-[9px] text-slate-400 font-medium">{d.date.split(',')[0]}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Department Breakdown */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                                <h2 className="font-bold text-slate-800 mb-1">Department Load</h2>
                                <p className="text-xs text-slate-400 mb-4 font-medium">All-time patient count per department</p>
                                {data.departmentBreakdown.length > 0 ? (
                                    <MiniBarChart
                                        data={data.departmentBreakdown.map(d => ({ label: d.dept, value: d.count }))}
                                    />
                                ) : (
                                    <p className="text-slate-400 text-sm text-center py-8 font-medium">No data yet</p>
                                )}
                            </div>

                            {/* Busiest Dept */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                                <h2 className="font-bold text-slate-800 mb-4">Busiest Department</h2>
                                {data.busiestDept.name !== 'N/A' ? (
                                    <div className="flex items-center justify-between">
                                        <DepartmentBadge department={data.busiestDept.name} size="lg" />
                                        <div className="text-right">
                                            <p className="text-4xl font-black text-slate-800">{data.busiestDept.count}</p>
                                            <p className="text-xs text-slate-400 font-semibold">total patients</p>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-slate-400 text-sm font-medium">No data available</p>
                                )}
                            </div>

                            {/* Doctor Workload */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                                <h2 className="font-bold text-slate-800 mb-4">Doctor Workload</h2>
                                {data.doctorWorkload.length === 0 ? (
                                    <p className="text-slate-400 text-sm font-medium">No doctors registered yet.</p>
                                ) : (
                                    <div className="space-y-3">
                                        {data.doctorWorkload.map((doc) => (
                                            <div key={doc.doctorId} className="flex items-center gap-3">
                                                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${doc.isAvailable ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-bold text-slate-800 text-sm truncate">{doc.name}</p>
                                                    <DepartmentBadge department={doc.department} />
                                                </div>
                                                <div className="text-right flex-shrink-0">
                                                    <p className="font-black text-slate-700">{doc.patientsHandled}</p>
                                                    <p className="text-xs text-slate-400">seen</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                        </div>
                    </div>
                ) : (
                    <div className="text-center text-slate-400 py-20 font-medium">
                        Could not load analytics data.
                    </div>
                )}
            
        </div>
    );
}
