import mongoose, { Document, Schema } from 'mongoose';

export interface ICustomer extends Document {
  fullName: string;
  phoneNumber: string;
  email?: string;
  address: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema = new Schema<ICustomer>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
      match: [/^[\d\s\-\+\(\)]+$/, 'Please enter a valid phone number'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    address: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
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

// Indexes for faster search
CustomerSchema.index({ fullName: 'text', phoneNumber: 'text', email: 'text' });
CustomerSchema.index({ phoneNumber: 1 });

export const Customer = mongoose.model<ICustomer>('Customer', CustomerSchema);
