// ─── Status & Core ──────────────────────────────────────────
export type PatientStatus = 'waiting' | 'active' | 'completed' | 'skipped';

export interface VisitRecord {
  date: string;
  department: string;
  symptoms?: string;
  token: string;
}

export interface Patient {
  _id: string;
  name: string;
  age: number;
  emergency: boolean;
  department: string;
  symptoms?: string;
  isFollowUp: boolean;
  priorityScore: number;
  tokenNumber: number;
  token: string; // e.g. GEN-101
  status: PatientStatus;
  doctorId?: string;
  skippedAt?: string;
  visitHistory: VisitRecord[];
  createdAt: string;
  updatedAt: string;
  waitTimeMinutes?: number;
  position?: number;
}

// ─── Queue ──────────────────────────────────────────────────
export interface QueueResponse {
  active: Patient[];
  waiting: Patient[];
  completed: Patient[];
  stats: QueueStats;
}

export interface QueueStats {
  waiting: number;
  active: number;
  completed: number;
  skipped: number;
  total: number;
  avgWaitTime: number;
}

// ─── Booking ─────────────────────────────────────────────────
export interface BookPatientResponse {
  patient: Patient;
  tokenNumber: number;
  token: string;
  waitTimeMinutes: number;
  position: number;
  triage?: TriageResult;
  message: string;
}

export interface BookFormData {
  name: string;
  age: string;
  emergency: boolean;
  department: string;
  symptoms: string;
  isFollowUp: boolean;
}

// ─── Doctor ──────────────────────────────────────────────────
export interface Doctor {
  _id: string;
  name: string;
  department: string;
  specialty?: string;
  isAvailable: boolean;
  activePatientId?: string;
  totalSeen: number;
}

// ─── AI Triage ───────────────────────────────────────────────
export interface TriageResult {
  suggestedDepartment: string;
  urgency: 'Emergency' | 'Urgent' | 'Normal';
  reasoning: string;
  confidence: number;
}

// ─── Analytics ───────────────────────────────────────────────
export interface DoctorWorkload {
  doctorId: string;
  name: string;
  department: string;
  patientsHandled: number;
  isAvailable: boolean;
}

export interface AnalyticsData {
  totalToday: number;
  completedToday: number;
  emergenciesToday: number;
  avgWaitTime: number;
  busiestDept: { name: string; count: number };
  departmentBreakdown: { dept: string; count: number }[];
  doctorWorkload: DoctorWorkload[];
  trend: { date: string; count: number }[];
}
