import mongoose, { Schema } from 'mongoose';

export interface IAppointment {
  patientId: string;
  doctorId: string;
  arrival_time: Date;
  exit_time: Date;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
  _id: string;
}

const appointmentSchema = new Schema<IAppointment>(
  {
    patientId: { type: String, required: true },
    doctorId: { type: String, required: true },
    arrival_time: { type: Date, required: true },
    exit_time: { type: Date, required: true },
    status: {
      type: String,
      required: true,
      enum: ['scheduled', 'completed', 'cancelled'] as const,
    },
  },
  { 
    timestamps: true,
    toObject: {  
      transform: function (doc, ret) {
        ret._id = ret._id.toString();
        return ret;
      },
    },
  }
);

const Appointment = mongoose.model<IAppointment>(
  'Appointment',
  appointmentSchema
);
export default Appointment;
