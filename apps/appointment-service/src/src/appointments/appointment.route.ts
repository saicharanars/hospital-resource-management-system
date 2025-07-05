import { Router } from 'express';
import {
  asyncHandler,
  createappointment,
  appointmentid,
  updateappointment,
  //   createdoctoravailabilty,
  //   Authorization,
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
  //   Authorization(['doctor', 'admin']),
  asyncHandler(doctorAppointmentcontroller.createAppointment)
);
doctorappointmentroute.post(
  '/find',
  validateRequest({ body: appointmentid }),
  // Authorization(['doctor', 'admin']),
  asyncHandler(doctorAppointmentcontroller.getAppointmentbyid)
);
doctorappointmentroute.post(
  '/update',
  validateRequest({ body: updateappointment }),
  // Authorization(['doctor', 'admin']),
  asyncHandler(doctorAppointmentcontroller.updateAppointmentbyid)
);
doctorappointmentroute.post(
  '/delete',
  validateRequest({ body: appointmentid }),
  // Authorization(['doctor', 'admin']),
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
  // Authorization(['doctor', 'admin']),
  asyncHandler(doctorAppointmentcontroller.findAppointmentbypatient)
);

export default doctorappointmentroute;
