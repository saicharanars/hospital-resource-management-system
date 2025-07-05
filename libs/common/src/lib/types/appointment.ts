import z from 'zod';
const appointment = z.object({
  _id: z.string(),
  patientId: z.uuid(),
  doctorId: z.uuid(),
  arrival_time: z.coerce.date(),
  exit_time: z.coerce.date(),
  status: z.enum(['scheduled', 'completed', 'cancelled']),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

const pagination = z.object({
  skip: z.string(),
  limit: z.string(),
});

const createappointment = appointment.omit({
  _id: true,
  createdAt: true,
  updatedAt: true,
  status: true,
});
const getappointments = z.object({
  items: z.array(appointment),
  count: z.number(),
});

const createbooking = createappointment.omit({
  patientId: true,
  status: true,
});
const updatebooking = createbooking.extend({
  old_arrival_time: z.coerce.date(),
  old_exit_time: z.coerce.date(),
});
const appointmentid = appointment.pick({
  _id: true,
});
const getappointmentdoctor = appointment.pick({
  doctorId: true,
});
const getappointmentpatient = appointment.pick({
  patientId: true,
});
const updateappointment = appointment.pick({
  _id: true,
  arrival_time: true,
  exit_time: true,
});

type createappointmentType = z.infer<typeof createappointment>;
type createbookingType = z.infer<typeof createbooking>;
type updatebookingType = z.infer<typeof updatebooking>;

type appointmentidType = z.infer<typeof appointmentid>;

type updateappointmentidType = z.infer<typeof updateappointment>;

type appointmentType = z.infer<typeof appointment>;
type getappointmentdoctorType = z.infer<typeof getappointmentdoctor>;
type getappointmentpatientType = z.infer<typeof getappointmentpatient>;

type getappointmentsType = z.infer<typeof getappointments>;

export {
  appointment,
  createappointment,
  createbooking,
  appointmentid,
  updateappointment,
  updatebooking,
  getappointmentdoctor,
  pagination,
  getappointments,
  getappointmentpatient,
};
export type {
  createappointmentType,
  appointmentType,
  appointmentidType,
  createbookingType,
  updateappointmentidType,
  updatebookingType,
  getappointmentdoctorType,
  getappointmentsType,
  getappointmentpatientType,
};
