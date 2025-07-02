import mongoose, { Document, Types } from 'mongoose';

export interface AvailableSlot {
  start: Date;
  end: Date;
  booked: boolean;
}

export interface DoctorAvailabilityDocument extends Document {
  doctorId: string;
  date: Date;
  availableSlots: Types.DocumentArray<AvailableSlot>;
}

const DoctorAvailabilitySchema = new mongoose.Schema<DoctorAvailabilityDocument>(
  {
    doctorId: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
      unique:true
    },
    availableSlots: [
      {
        start: {
          type: Date,
          required: true,
        },
        end: {
          type: Date,
          required: true,
        },
        booked: {
          type: Boolean,
          default: false,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const DoctorAvailability = mongoose.model<DoctorAvailabilityDocument>('DoctorAvailability', DoctorAvailabilitySchema);
export type DoctorAvailabilitySlotsType = AvailableSlot[];
export default DoctorAvailability;