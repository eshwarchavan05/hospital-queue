import mongoose, { Document, Schema } from 'mongoose';

export interface IDoctor extends Document {
    name: string;
    department: string;
    specialty?: string;
    isAvailable: boolean;
    activePatientId?: string;
    totalSeen: number;
    createdAt: Date;
    updatedAt: Date;
}

const DoctorSchema = new Schema<IDoctor>(
    {
        name: {
            type: String,
            required: [true, 'Doctor name is required'],
            trim: true,
        },
        department: {
            type: String,
            required: [true, 'Department is required'],
            enum: ['General', 'Cardiology', 'Orthopedics', 'ENT'],
        },
        specialty: {
            type: String,
        },
        isAvailable: {
            type: Boolean,
            default: true,
        },
        activePatientId: {
            type: String,
            default: null,
        },
        totalSeen: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

export const Doctor = mongoose.model<IDoctor>('Doctor', DoctorSchema);
