import { Router } from 'express';
import {
  asyncHandler,
  createdoctoravailabilty,
  Authorization,
  validateRequest,
  getAvailabilitydoctorbydate,
  updateAvailabilitydoctorbydate,
  deleteAvailabilitydoctorbydate,
} from '@/hrms-server/common';
import doctoravailabilitycontroller from './doctoravailability.controller';

const doctoravailabilityroute: Router = Router();

doctoravailabilityroute.post(
  '/availability/create',
  validateRequest({ body: createdoctoravailabilty }),
  // Authorization(['doctor', 'admin']),
  asyncHandler(doctoravailabilitycontroller.createAvailability)
);
doctoravailabilityroute.post(
  '/availability/find',
  validateRequest({ body: getAvailabilitydoctorbydate }),
  Authorization(['doctor', 'admin']),
  asyncHandler(doctoravailabilitycontroller.findAvailability)
);
doctoravailabilityroute.post(
  '/availability/update',
  validateRequest({ body: updateAvailabilitydoctorbydate }),
  Authorization(['doctor', 'admin']),
  asyncHandler(doctoravailabilitycontroller.updateAvailability)
);
doctoravailabilityroute.post(
  '/availability/delete',
  validateRequest({ body: deleteAvailabilitydoctorbydate }),
  Authorization(['doctor', 'admin']),
  asyncHandler(doctoravailabilitycontroller.deleteAvailability)
);
export default doctoravailabilityroute;
