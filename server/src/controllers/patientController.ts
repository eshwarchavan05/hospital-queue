import { Request, Response, NextFunction } from 'express';
import { Patient } from '../models/Patient';
import { Doctor } from '../models/Doctor';
import {
  calculatePriorityScore,
  getNextTokenNumber,
  getFullQueue,
  getQueueStats,
} from '../services/queueService';
import { getAnalytics } from '../services/analyticsService';
import { triageSymptoms } from '../services/symptomTriageService';
import { getIO } from '../config/socket';

// ─── Patient Registration ───────────────────────────────────
export const addPatient = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, age, emergency, department, symptoms, isFollowUp, doctorId } = req.body;

    if (!name || name.trim().length < 2) { res.status(400).json({ error: 'Valid patient name is required (min 2 chars)' }); return; }
    if (age === undefined || age === null || isNaN(Number(age))) { res.status(400).json({ error: 'Valid patient age is required' }); return; }

    const numAge = Number(age);
    if (numAge < 0 || numAge > 150) { res.status(400).json({ error: 'Age must be between 0 and 150' }); return; }

    const dept = department || 'General';
    const followUp = Boolean(isFollowUp);
    const priorityScore = calculatePriorityScore(numAge, Boolean(emergency), followUp);
    const { tokenNumber, token } = await getNextTokenNumber(dept);

    // Run AI triage
    const triage = symptoms ? triageSymptoms(symptoms) : null;

    const patient = await Patient.create({
      name: name.trim(),
      age: numAge,
      emergency: Boolean(emergency),
      department: dept,
      symptoms,
      isFollowUp: followUp,
      priorityScore,
      tokenNumber,
      token,
      status: 'waiting',
      doctorId: doctorId || null,
    });

    const queue = await getFullQueue();
    const stats = await getQueueStats();
    const positionInDept = queue.waiting.filter(p => p.department === dept).findIndex(
      (p) => p._id.toString() === patient._id.toString()
    );
    const avgMins = { General: 8, Cardiology: 15, Orthopedics: 12, ENT: 10 }[dept] || 10;
    const activeInDept = queue.active.find(p => p.department === dept);
    const waitTimeMinutes = (positionInDept + (activeInDept ? 1 : 0)) * avgMins;

    const io = getIO();
    io.emit('queueUpdated', { ...queue, stats });

    res.status(201).json({
      patient,
      tokenNumber,
      token,
      waitTimeMinutes,
      position: positionInDept + 1,
      triage,
      message: `Token ${token} assigned to ${dept}. Estimated wait: ${waitTimeMinutes} mins.`,
    });
  } catch (err) { next(err); }
};

// ─── Get Full Queue ──────────────────────────────────────────
export const getQueue = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { department } = req.query;
    const queue = await getFullQueue(department as string | undefined);
    const stats = await getQueueStats();
    res.json({ ...queue, stats });
  } catch (err) { next(err); }
};

// ─── Call Next Patient ───────────────────────────────────────
export const callNext = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { department, doctorId } = req.body;
    const dept = department || 'General';

    // Check for already-active patient in this dept
    const activePatient = await Patient.findOne({ status: 'active', department: dept });
    if (activePatient) {
      res.status(400).json({
        error: `A patient (${activePatient.token}) is already being seen in ${dept}. Mark them as completed first.`,
        activePatient,
      });
      return;
    }

    const nextPatient = await Patient.findOneAndUpdate(
      { status: 'waiting', department: dept },
      { status: 'active', doctorId: doctorId || null },
      { sort: { priorityScore: -1, createdAt: 1 }, new: true }
    );

    if (!nextPatient) { res.status(404).json({ error: `No patients in queue for ${dept}` }); return; }

    // Update doctor's active patient
    if (doctorId) {
      await Doctor.findByIdAndUpdate(doctorId, { activePatientId: nextPatient._id.toString(), isAvailable: false });
    }

    const io = getIO();
    const updatedQueue = await getFullQueue();
    const stats = await getQueueStats();
    io.emit('queueUpdated', { ...updatedQueue, stats });
    io.emit('patientCalled', {
      patient: nextPatient,
      message: `Now calling: ${nextPatient.name} (${nextPatient.token}) to ${nextPatient.department}`,
    });

    res.json({ patient: nextPatient, message: `Now calling ${nextPatient.name} — ${nextPatient.token}` });
  } catch (err) { next(err); }
};

// ─── Complete Patient ────────────────────────────────────────
export const completePatient = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { patientId, department } = req.body;
    let query: any = { status: 'active' };
    if (patientId) query._id = patientId;
    else if (department) query.department = department;

    const patient = await Patient.findOneAndUpdate(query, { status: 'completed' }, { new: true });
    if (!patient) { res.status(404).json({ error: 'No active patient to complete' }); return; }

    // Append visit to history
    await Patient.findByIdAndUpdate(patient._id, {
      $push: {
        visitHistory: {
          date: new Date(),
          department: patient.department,
          symptoms: patient.symptoms,
          token: patient.token,
        },
      },
    });

    // Free the doctor
    if (patient.doctorId) {
      const doc = await Doctor.findById(patient.doctorId);
      if (doc) {
        await Doctor.findByIdAndUpdate(patient.doctorId, {
          activePatientId: null,
          isAvailable: true,
          $inc: { totalSeen: 1 },
        });
      }
    }

    const io = getIO();
    const updatedQueue = await getFullQueue();
    const stats = await getQueueStats();
    io.emit('queueUpdated', { ...updatedQueue, stats });

    res.json({ patient, message: `${patient.name} (${patient.token}) marked as completed` });
  } catch (err) { next(err); }
};

// ─── Skip / No-Show Patient ──────────────────────────────────
export const skipPatient = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { patientId, department } = req.body;
    let query: any = { status: 'waiting' };
    if (patientId) query._id = patientId;
    else if (department) query.department = department;

    const patient = await Patient.findOneAndUpdate(
      query,
      { status: 'skipped', skippedAt: new Date() },
      { sort: { priorityScore: -1, createdAt: 1 }, new: true }
    );

    if (!patient) { res.status(404).json({ error: 'No patient to skip' }); return; }

    const io = getIO();
    const updatedQueue = await getFullQueue();
    const stats = await getQueueStats();
    io.emit('queueUpdated', { ...updatedQueue, stats });
    io.emit('patientSkipped', {
      patient,
      message: `Patient ${patient.name} (${patient.token}) marked as no-show.`,
    });

    res.json({ patient, message: `${patient.name} (${patient.token}) marked as skipped/no-show` });
  } catch (err) { next(err); }
};

// ─── Queue Stats ─────────────────────────────────────────────
export const getStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stats = await getQueueStats();
    res.json(stats);
  } catch (err) { next(err); }
};

// ─── Analytics ───────────────────────────────────────────────
export const getAnalyticsData = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await getAnalytics();
    res.json(data);
  } catch (err) { next(err); }
};

// ─── AI Symptom Triage ───────────────────────────────────────
export const runTriage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { symptoms } = req.body;
    const result = triageSymptoms(symptoms || '');
    res.json(result);
  } catch (err) { next(err); }
};

// ─── Doctor Management ───────────────────────────────────────
export const getDoctors = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { department } = req.query;
    const filter: any = {};
    if (department) filter.department = department;
    const doctors = await Doctor.find(filter).lean();
    res.json(doctors);
  } catch (err) { next(err); }
};

export const addDoctor = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, department, specialty } = req.body;
    if (!name || !department) { res.status(400).json({ error: 'Doctor name and department are required' }); return; }
    const doctor = await Doctor.create({ name: name.trim(), department, specialty });
    res.status(201).json(doctor);
  } catch (err) { next(err); }
};

export const seedDoctors = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const count = await Doctor.countDocuments();
    if (count > 0) { res.json({ message: `${count} doctors already exist.` }); return; }

    await Doctor.insertMany([
      { name: 'Dr. Arjun Sharma', department: 'General', specialty: 'Family Medicine' },
      { name: 'Dr. Priya Mehta', department: 'Cardiology', specialty: 'Interventional Cardiology' },
      { name: 'Dr. Rohan Verma', department: 'Orthopedics', specialty: 'Sports Medicine' },
      { name: 'Dr. Kavya Nair', department: 'ENT', specialty: 'Head & Neck Surgery' },
    ]);

    res.json({ message: 'Default doctors seeded successfully.' });
  } catch (err) { next(err); }
};
