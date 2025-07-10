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
import AppointmentCache from '../cache/repository/appointCache';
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
      let result = await AppointmentCache.fetchById(body._id);
      if (!result) {
        result = await doctorAppointmentservice.getAppointentById(body);
        AppointmentCache.save(result).catch(console.error);
      }
      res.status(201).json(result);
    },
    updateAppointmentbyid: async (req: Request, res: Response) => {
      const body: updateappointmentidType = updateappointment.parse(req.body);
      const result = await doctorAppointmentservice.updateAppointment(body);
      await AppointmentCache.deleteById(body._id);
      res.status(201).json(result);
    },
    deleteAppointmentbyid: async (req: Request, res: Response) => {
      const body: appointmentidType = appointmentid.parse(req.body);
      const result = await doctorAppointmentservice.deleteAppointment(body);
      await AppointmentCache.deleteById(body._id);
      res.status(201).json(result);
    },
    findAppointmentbydoctor: async (req: Request, res: Response) => {
      const params: getappointmentdoctorType = getappointmentdoctor.parse(
        req.params
      );
      const { skip, limit } = req.query;

      let result = await AppointmentCache.fetchDoctorAppointments(
        params.doctorId,
        Number(skip),
        Number(limit)
      );
      console.log(result,"from cache")
      if (!result || !result.items || result.items.length === 0) {
        result = await doctorAppointmentservice.getAppointentsByDoctor(
          params,
          Number(skip),
          Number(limit)
        );

        if (result && result.items && result.items.length > 0) {
          AppointmentCache.saveDoctorAppointments(
            params.doctorId,
            result,
            Number(skip),
            Number(limit)
          ).catch(console.error);
        }
      }
      res.status(200).json(result);
    },
    findAppointmentbypatient: async (req: Request, res: Response) => {
      const params: getappointmentpatientType = getappointmentpatient.parse(
        req.params
      );
      const { skip, limit } = req.query;
      let result = await AppointmentCache.fetchPatientAppointments(
        params.patientId,
        Number(skip),
        Number(limit)
      );

      if (!result || !result.items || result.items.length === 0) {
        result = await doctorAppointmentservice.getAppointentsByPatient(
          params,
          Number(skip),
          Number(limit)
        );

        if (result && result.items && result.items.length > 0) {
          AppointmentCache.savePatientAppointments(
            params.patientId,
            result,
            Number(skip),
            Number(limit)
          ).catch(console.error);
        }
      }

      res.status(200).json(result);
    },
  };
};

const doctorAppointmentService = new DoctorAppointmentService();
const doctorAppointmentcontroller = controller(doctorAppointmentService);
export default doctorAppointmentcontroller;
