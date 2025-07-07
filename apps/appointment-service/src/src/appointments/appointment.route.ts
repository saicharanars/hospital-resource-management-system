import { Router } from 'express';
import {
  asyncHandler,
  createappointment,
  appointmentid,
  updateappointment,
  Authorization,
  validateRequest,
  getappointmentdoctor,
  pagination,
  getappointmentpatient,
} from '@/hrms-server/common';
import doctorAppointmentcontroller from './appointment.controller';

const doctorappointmentroute: Router = Router();

doctorappointmentroute.post(
  '/create',
  validateRequest({ body: createappointment }),
  Authorization(['doctor','patient', 'admin']),
  asyncHandler(doctorAppointmentcontroller.createAppointment)
);
doctorappointmentroute.post(
  '/find',
  validateRequest({ body: appointmentid }),
  Authorization(['doctor','patient', 'admin']),
  asyncHandler(doctorAppointmentcontroller.getAppointmentbyid)
);
doctorappointmentroute.post(
  '/update',
  validateRequest({ body: updateappointment }),
    Authorization(['patient', 'doctor', 'admin']),
  asyncHandler(doctorAppointmentcontroller.updateAppointmentbyid)
);
doctorappointmentroute.post(
  '/delete',
  validateRequest({ body: appointmentid }),
  Authorization(['doctor','patient', 'admin']),
  asyncHandler(doctorAppointmentcontroller.deleteAppointmentbyid)
);
doctorappointmentroute.get(
  '/find/doctors/:doctorId',
  validateRequest({ params: getappointmentdoctor, query: pagination }),
  // Authorization(['doctor', 'admin']),
  asyncHandler(doctorAppointmentcontroller.findAppointmentbydoctor)
);
doctorappointmentroute.get(
  '/find/patients/:patientId',
  validateRequest({ params: getappointmentpatient, query: pagination }),
  Authorization(['patient', 'admin']),

  asyncHandler(doctorAppointmentcontroller.findAppointmentbypatient)
);

export default doctorappointmentroute;
