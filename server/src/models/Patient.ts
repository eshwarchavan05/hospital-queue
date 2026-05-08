import mongoose, { Document, Schema } from 'mongoose';

export type PatientStatus = 'waiting' | 'active' | 'completed' | 'skipped';

export interface IVisitRecord {
  date: Date;
  department: string;
  symptoms?: string;
  token: string;
}

export interface IPatient extends Document {
  name: string;
  age: number;
  emergency: boolean;
  priorityScore: number;
  tokenNumber: number;
  token: string; // e.g. GEN-101
  status: PatientStatus;
  department: string;
  symptoms?: string;
  isFollowUp: boolean;
  doctorId?: string;
  skippedAt?: Date;
  visitHistory: IVisitRecord[];
  createdAt: Date;
  updatedAt: Date;
}

const VisitRecordSchema = new Schema<IVisitRecord>(
  {
    date: { type: Date, default: Date.now },
    department: { type: String, required: true },
    symptoms: { type: String },
    token: { type: String, required: true },
  },
  { _id: false }
);

const PatientSchema = new Schema<IPatient>(
  {
    name: {
      type: String,
      required: [true, 'Patient name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    age: {
      type: Number,
      required: [true, 'Patient age is required'],
      min: [0, 'Age cannot be negative'],
      max: [150, 'Age cannot exceed 150'],
    },
    emergency: {
      type: Boolean,
      default: false,
    },
    priorityScore: {
      type: Number,
      default: 0,
    },
    tokenNumber: {
      type: Number,
      required: true,
    },
    token: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['waiting', 'active', 'completed', 'skipped'],
      default: 'waiting',
    },
    department: {
      type: String,
      default: 'General',
    },
    symptoms: {
      type: String,
    },
    isFollowUp: {
      type: Boolean,
      default: false,
    },
    doctorId: {
      type: String,
    },
    skippedAt: {
      type: Date,
    },
    visitHistory: {
      type: [VisitRecordSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Index for queue sorting
PatientSchema.index({ status: 1, priorityScore: -1, createdAt: 1 });
PatientSchema.index({ department: 1, status: 1 });

export const Patient = mongoose.model<IPatient>('Patient', PatientSchema);
