import { BookFormData, BookPatientResponse, QueueResponse, TriageResult, AnalyticsData, Doctor } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
    ...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }

  return res.json();
}

export const api = {
  // ─── Queue ───────────────────────────────────────────────────
  getQueue: (department?: string): Promise<QueueResponse> => {
    const params = department ? `?department=${encodeURIComponent(department)}` : '';
    return request<QueueResponse>(`/queue${params}`);
  },

  bookPatient: (data: BookFormData): Promise<BookPatientResponse> =>
    request<BookPatientResponse>('/patient', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  callNext: (department: string, doctorId?: string): Promise<any> =>
    request('/next', {
      method: 'POST',
      body: JSON.stringify({ department, doctorId }),
    }),

  completePatient: (patientId?: string, department?: string): Promise<any> =>
    request('/complete', {
      method: 'POST',
      body: JSON.stringify({ patientId, department }),
    }),

  skipPatient: (patientId?: string, department?: string): Promise<any> =>
    request('/skip', {
      method: 'POST',
      body: JSON.stringify({ patientId, department }),
    }),

  getStats: (): Promise<any> => request('/stats'),

  // ─── Analytics ──────────────────────────────────────────────
  getAnalytics: (): Promise<AnalyticsData> => request<AnalyticsData>('/analytics'),

  // ─── AI Triage ──────────────────────────────────────────────
  triageSymptoms: (symptoms: string): Promise<TriageResult> =>
    request<TriageResult>('/triage', {
      method: 'POST',
      body: JSON.stringify({ symptoms }),
    }),

  // ─── Doctors ─────────────────────────────────────────────────
  getDoctors: (department?: string): Promise<Doctor[]> => {
    const params = department ? `?department=${encodeURIComponent(department)}` : '';
    return request<Doctor[]>(`/doctors${params}`);
  },

  addDoctor: (data: { name: string; department: string; specialty?: string }): Promise<Doctor> =>
    request<Doctor>('/doctor', { method: 'POST', body: JSON.stringify(data) }),

  seedDoctors: (): Promise<any> =>
    request('/doctors/seed', { method: 'POST' }),
};
