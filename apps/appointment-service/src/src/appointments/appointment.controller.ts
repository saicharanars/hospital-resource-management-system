import { Request, Response } from 'express';
import {
  createappointment,
  createappointmentType,
  appointmentid,
  appointmentidType,
  updateappointment,
  updateappointmentidType,
  getappointmentdoctorType,
  getappointmentdoctor,
  getappointmentpatientType,
  getappointmentpatient,
} from '@/hrms-server/common';
import DoctorAppointmentService from './appointment.service';

const controller = (doctorAppointmentservice: DoctorAppointmentService) => {
  return {
    createAppointment: async (req: Request, res: Response) => {
      const body: createappointmentType = createappointment.parse(req.body);
      const result = await doctorAppointmentservice.createAppointment(body);
      res.status(201).json(result);
    },
    getAppointmentbyid: async (req: Request, res: Response) => {
      const body: appointmentidType = appointmentid.parse(req.body);
      const result = await doctorAppointmentservice.getAppointentById(body);
      res.status(201).json(result);
    },
    updateAppointmentbyid: async (req: Request, res: Response) => {
      const body: updateappointmentidType = updateappointment.parse(req.body);
      const result = await doctorAppointmentservice.updateAppointment(body);
      res.status(201).json(result);
    },
    deleteAppointmentbyid: async (req: Request, res: Response) => {
      const body: appointmentidType = appointmentid.parse(req.body);
      const result = await doctorAppointmentservice.deleteAppointment(body);
      res.status(201).json(result);
    },
    findAppointmentbydoctor: async (req: Request, res: Response) => {
      const params: getappointmentdoctorType = getappointmentdoctor.parse(
        req.params
      );
      const { skip, limit } = req.query;
      const result = await doctorAppointmentservice.getAppointentsByDoctor(
        params,
        Number(skip),
        Number(limit)
      );
      res.status(200).json(result);
    },
    findAppointmentbypatient: async (req: Request, res: Response) => {
      const params: getappointmentpatientType = getappointmentpatient.parse(
        req.params
      );
      const { skip, limit } = req.query;
      const result = await doctorAppointmentservice.getAppointentsByPatient(
        params,
        Number(skip),
        Number(limit)
      );
      res.status(200).json(result);
    },
  };
};

const doctorAppointmentService = new DoctorAppointmentService();
const doctorAppointmentcontroller = controller(doctorAppointmentService);
export default doctorAppointmentcontroller;
