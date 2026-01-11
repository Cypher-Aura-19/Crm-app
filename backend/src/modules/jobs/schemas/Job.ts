import mongoose, { Document, Schema, Types } from 'mongoose';
import { JobStatus } from '../../../config/constants.js';

export interface IPartUsed {
  productId: Types.ObjectId;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface IJob extends Document {
  jobId: string;
  customerId: Types.ObjectId;
  deviceName: string;
  problemDescription: string;
  assignedTechnician: string;
  status: JobStatus;
  partsUsed: IPartUsed[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PartUsedSchema = new Schema<IPartUsed>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    productName: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const JobSchema = new Schema<IJob>(
  {
    jobId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    deviceName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    problemDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    assignedTechnician: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    status: {
      type: String,
      enum: Object.values(JobStatus),
      default: JobStatus.RECEIVED,
      required: true,
    },
    partsUsed: {
      type: [PartUsedSchema],
      default: [],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
JobSchema.index({ jobId: 1 });
JobSchema.index({ customerId: 1 });
JobSchema.index({ status: 1 });
JobSchema.index({ createdAt: -1 });

// Auto-generate job ID before save
JobSchema.pre('save', async function (next) {
  if (!this.jobId) {
    const count = await mongoose.model<IJob>('Job').countDocuments();
    const year = new Date().getFullYear();
    this.jobId = `JOB-${year}-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

export const Job = mongoose.model<IJob>('Job', JobSchema);
