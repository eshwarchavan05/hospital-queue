'use client';

import { Patient } from '@/types';
import { DepartmentBadge } from '@/components/ui/DepartmentBadge';

interface PatientCardProps {
  patient: Patient;
  rank?: number;
  showWaitTime?: boolean;
}

export function PatientCard({ patient, rank, showWaitTime = true }: PatientCardProps) {
  const isActive = patient.status === 'active';
  const isSkipped = patient.status === 'skipped';
  const isRepeat = patient.visitHistory && patient.visitHistory.length > 0;

  return (
    <div
      className={`rounded-2xl border p-5 transition-all duration-300 ${isActive
          ? 'bg-emerald-50 border-emerald-200 shadow-md ring-2 ring-emerald-100'
          : isSkipped
            ? 'bg-slate-50 border-slate-200 opacity-60'
            : 'bg-white border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300'
        }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-3">
          {rank && (
            <span className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-base flex-shrink-0 ${isActive ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
              {rank}
            </span>
          )}
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className={`font-bold text-base ${isActive ? 'text-emerald-800' : 'text-slate-800'}`}>
                {patient.name}
              </h3>
              {patient.emergency && (
                <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold border border-red-200">
                  🚨 Emergency
                </span>
              )}
              {isRepeat && (
                <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold border border-purple-200">
                  Return Visit
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Age {patient.age}</p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          {/* Smart token */}
          <span className={`font-mono font-black text-sm px-2.5 py-1 rounded-lg ${isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
            }`}>
            {patient.token || `#${patient.tokenNumber}`}
          </span>
          <DepartmentBadge department={patient.department} />
        </div>
      </div>

      {/* Symptoms */}
      {patient.symptoms && (
        <p className="text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-2 mb-3 border border-slate-100 leading-relaxed">
          <span className="font-semibold text-slate-600">Symptoms: </span>{patient.symptoms}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
          {patient.isFollowUp && <span className="text-indigo-600 font-semibold">↩ Follow-up</span>}
          <span>{new Date(patient.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        {showWaitTime && patient.waitTimeMinutes !== undefined && !isActive && (
          <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${patient.waitTimeMinutes <= 10
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : patient.waitTimeMinutes <= 20
                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
            ~{patient.waitTimeMinutes}m wait
          </span>
        )}
        {isActive && (
          <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            In Consultation
          </span>
        )}
        {isSkipped && (
          <span className="text-xs font-bold text-slate-400">No-Show</span>
        )}
      </div>
    </div>
  );
}
