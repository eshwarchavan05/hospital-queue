'use client';

import { useEffect, useState, useCallback } from 'react';

export type ToastType = 'info' | 'warning' | 'success' | 'error';

export interface ToastMessage {
    id: string;
    type: ToastType;
    title: string;
    message: string;
}

// Simple event bus for toasts
type ToastListener = (toast: ToastMessage) => void;
const listeners: ToastListener[] = [];

export function showToast(type: ToastType, title: string, message: string) {
    const toast: ToastMessage = { id: Date.now().toString(), type, title, message };
    listeners.forEach(l => l(toast));
}

const ICONS: Record<ToastType, string> = {
    info: '🔔',
    warning: '⚠️',
    success: '✅',
    error: '❌',
};

const COLORS: Record<ToastType, string> = {
    info: 'border-blue-200 bg-blue-50',
    warning: 'border-amber-200 bg-amber-50',
    success: 'border-emerald-200 bg-emerald-50',
    error: 'border-red-200 bg-red-50',
};

const TEXT_COLORS: Record<ToastType, string> = {
    info: 'text-blue-800',
    warning: 'text-amber-800',
    success: 'text-emerald-800',
    error: 'text-red-800',
};

export function ToastContainer() {
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    const addToast = useCallback((toast: ToastMessage) => {
        setToasts(prev => [...prev.slice(-4), toast]); // max 5
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== toast.id));
        }, 5000);
    }, []);

    useEffect(() => {
        listeners.push(addToast);
        return () => {
            const idx = listeners.indexOf(addToast);
            if (idx > -1) listeners.splice(idx, 1);
        };
    }, [addToast]);

    const remove = (id: string) => setToasts(prev => prev.filter(t => t.id !== id));

    return (
        <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-3 pointer-events-none">
            {toasts.map(toast => (
                <div
                    key={toast.id}
                    className={`pointer-events-auto flex items-start gap-3 px-4 py-3.5 rounded-xl border shadow-lg max-w-sm animate-slide-in ${COLORS[toast.type]}`}
                    style={{ animation: 'slide-in 0.35s cubic-bezier(0.16,1,0.3,1)' }}
                >
                    <span className="text-lg flex-shrink-0 mt-0.5">{ICONS[toast.type]}</span>
                    <div className="flex-1 min-w-0">
                        <p className={`text-sm font-bold ${TEXT_COLORS[toast.type]}`}>{toast.title}</p>
                        <p className={`text-xs mt-0.5 leading-relaxed ${TEXT_COLORS[toast.type]} opacity-80`}>{toast.message}</p>
                    </div>
                    <button
                        onClick={() => remove(toast.id)}
                        className={`text-xs opacity-50 hover:opacity-100 flex-shrink-0 font-bold ${TEXT_COLORS[toast.type]}`}
                    >
                        ✕
                    </button>
                </div>
            ))}
            <style jsx global>{`
        @keyframes slide-in {
          from { opacity: 0; transform: translateX(30px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
        </div>
    );
}
