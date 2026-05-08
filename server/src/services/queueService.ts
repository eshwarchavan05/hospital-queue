import { IPatient, Patient } from '../models/Patient';

export const DEPARTMENT_AVG_MINUTES: Record<string, number> = {
  General: 8,
  Cardiology: 15,
  Orthopedics: 12,
  ENT: 10,
};

export const DEPARTMENT_PREFIXES: Record<string, string> = {
  General: 'GEN',
  Cardiology: 'CAR',
  Orthopedics: 'ORT',
  ENT: 'ENT',
};

export const calculatePriorityScore = (age: number, emergency: boolean, isFollowUp: boolean): number => {
  let score = 0;
  if (emergency) score += 10;
  if (age > 60) score += 2;
  if (age < 5) score += 2;
  if (isFollowUp) score += 1;
  return score;
};

export const getNextTokenNumber = async (department: string): Promise<{ tokenNumber: number; token: string }> => {
  const prefix = DEPARTMENT_PREFIXES[department] || 'GEN';
  const lastPatient = await Patient.findOne({ department }).sort({ tokenNumber: -1 }).lean();
  const base = 100;
  const tokenNumber = lastPatient ? lastPatient.tokenNumber + 1 : base + 1;
  const token = `${prefix}-${tokenNumber}`;
  return { tokenNumber, token };
};

export const getWaitingQueue = async (department?: string): Promise<IPatient[]> => {
  const filter: any = { status: 'waiting' };
  if (department) filter.department = department;
  const result = await Patient.find(filter)
    .sort({ priorityScore: -1, createdAt: 1 })
    .lean();
  return result as unknown as IPatient[];
};

export const getActivePatients = async (department?: string): Promise<IPatient[]> => {
  const filter: any = { status: 'active' };
  if (department) filter.department = department;
  const result = await Patient.find(filter).lean();
  return result as unknown as IPatient[];
};

export const getQueueStats = async () => {
  const [waiting, active, completed, skipped] = await Promise.all([
    Patient.countDocuments({ status: 'waiting' }),
    Patient.countDocuments({ status: 'active' }),
    Patient.countDocuments({ status: 'completed' }),
    Patient.countDocuments({ status: 'skipped' }),
  ]);

  const waitingPatients = await getWaitingQueue();
  const avgWaitTime = waitingPatients.length > 0
    ? Math.round(waitingPatients.length * 10)
    : 0;

  return { waiting, active, completed, skipped, total: waiting + active + completed + skipped, avgWaitTime };
};

export const getFullQueue = async (department?: string) => {
  const waitFilter: any = { status: 'waiting' };
  const activeFilter: any = { status: 'active' };
  if (department) {
    waitFilter.department = department;
    activeFilter.department = department;
  }

  const [waitingPatients, activePatients, completedPatients] = await Promise.all([
    Patient.find(waitFilter).sort({ priorityScore: -1, createdAt: 1 }).lean(),
    Patient.find(activeFilter).lean(),
    Patient.find({ status: 'completed' }).sort({ updatedAt: -1 }).limit(20).lean(),
  ]);

  const activeByDept = new Map<string, number>();
  activePatients.forEach(p => {
    activeByDept.set(p.department, (activeByDept.get(p.department) || 0) + 1);
  });

  const waitingWithTime = waitingPatients.map((p, index) => {
    const avgMins = DEPARTMENT_AVG_MINUTES[p.department] || 10;
    const patientsAhead = waitingPatients.slice(0, index).filter(a => a.department === p.department).length;
    const activeCountInDept = activeByDept.get(p.department) || 0;
    const waitTimeMinutes = Math.max(1, (patientsAhead + (activeCountInDept > 0 ? 1 : 0)) * avgMins);
    return { ...p, waitTimeMinutes, position: index + 1 };
  });

  return {
    active: activePatients as unknown as IPatient[],
    waiting: waitingWithTime as unknown as IPatient[],
    completed: completedPatients as unknown as IPatient[],
  };
};
