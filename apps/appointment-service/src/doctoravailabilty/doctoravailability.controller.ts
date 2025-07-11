import { Request, Response } from 'express';
import {
  createdoctoravailabilty,
  createdoctoravailabiltytype,
  deleteAvailabilitydoctorbydate,
  getAvailabilitydoctorbydate,
  getAvailabilitydoctorbydateType,
  updateAvailabilitydoctorbydate,
  updateAvailabilitydoctorbydateType,
} from '@/hrms-server/common';
import DoctorAvailabilityService from './doctoravailability.service';

const controller = (doctoravailabilityservice: DoctorAvailabilityService) => {
  return {
    createAvailability: async (req: Request, res: Response) => {
      console.log(req.body);
      const body: createdoctoravailabiltytype = createdoctoravailabilty.parse(
        req.body
      );
      const result = await doctoravailabilityservice.createAvailability(body);
      console.error(res);
      res.status(201).json(result);
    },
    findAvailability: async (req: Request, res: Response) => {
      const body: getAvailabilitydoctorbydateType =
        getAvailabilitydoctorbydate.parse(req.body);
      const result = await doctoravailabilityservice.getAvailability(body);
      if (!result) {
        res.status(200).json({
          message: 'no availabale slots found',
        });
        return;
      }
      res.status(201).json(result);
    },
    updateAvailability: async (req: Request, res: Response) => {
      const body: updateAvailabilitydoctorbydateType =
        updateAvailabilitydoctorbydate.parse(req.body);
      const result = await doctoravailabilityservice.updateAvailability(body);
      res.status(201).json(result);
    },
    deleteAvailability: async (req: Request, res: Response) => {
      const body: getAvailabilitydoctorbydateType =
        deleteAvailabilitydoctorbydate.parse(req.body);
      const result = await doctoravailabilityservice.deleteAvailability(body)
      res.status(201).json(result);
    },
  };
};

const doctorAvailabilityService = new DoctorAvailabilityService();
const doctoravailabilitycontroller = controller(doctorAvailabilityService);
export default doctoravailabilitycontroller;
