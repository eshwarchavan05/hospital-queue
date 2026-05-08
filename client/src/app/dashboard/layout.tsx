'use client';

import { ReactNode } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { ConnectionBadge } from '@/components/ui/ConnectionBadge';
import { useSocket } from '@/lib/useSocket';

export default function DashboardLayout({ children }: { children: ReactNode }) {
    const { connected } = useSocket();

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0 max-h-screen">
                <header className="h-16 bg-white border-b border-slate-200 shrink-0 flex items-center justify-between px-6 shadow-sm z-10">
                    <div className="flex items-center gap-4">
                        <h2 className="text-xl font-bold text-slate-800">Hospital Workflow</h2>
                    </div>
                    <div className="flex items-center gap-4">
                        <ConnectionBadge connected={connected} />
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-slate-50 relative">
                    <div className="max-w-7xl mx-auto w-full">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
