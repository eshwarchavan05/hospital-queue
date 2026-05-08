import { Router } from 'express';
import {
  addPatient,
  getQueue,
  callNext,
  completePatient,
  skipPatient,
  getStats,
  getAnalyticsData,
  runTriage,
  getDoctors,
  addDoctor,
  seedDoctors,
} from '../controllers/patientController';

const router = Router();

// ─── Patient Queue ────────────────────────────────────────────
router.post('/patient', addPatient);
router.get('/queue', getQueue); // ?department=Cardiology support
router.post('/next', callNext);
router.post('/complete', completePatient);
router.post('/skip', skipPatient);
router.get('/stats', getStats);

// ─── Analytics ────────────────────────────────────────────────
router.get('/analytics', getAnalyticsData);

// ─── AI Triage ────────────────────────────────────────────────
router.post('/triage', runTriage);

// ─── Doctors ──────────────────────────────────────────────────
router.get('/doctors', getDoctors);
router.post('/doctor', addDoctor);
router.post('/doctors/seed', seedDoctors);

export default router;
