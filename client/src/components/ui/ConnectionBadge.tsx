'use client';

interface ConnectionBadgeProps {
  connected: boolean;
}

export function ConnectionBadge({ connected }: ConnectionBadgeProps) {
  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
      connected
        ? 'bg-green-50 text-green-700 border-green-200'
        : 'bg-slate-50 text-slate-500 border-slate-200'
    }`}>
      <span className="relative flex h-1.5 w-1.5">
        {connected && (
          <span className="ping-slow absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
        )}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${connected ? 'bg-green-500' : 'bg-slate-400'}`} />
      </span>
      {connected ? 'Live' : 'Connecting…'}
    </div>
  );
}
