import z from 'zod';

const doctoravailabilty = z.object({
  doctorId: z.uuid(),
  date: z.coerce.date(),
  availableSlots: z.array(
    z.object({
      start: z.coerce.date(),
      end: z.coerce.date(),
      booked: z.boolean(),
    })
  ),
  createdAt: z.date(),
  updatedAt: z.date(),
});
const createdoctoravailabilty = doctoravailabilty.omit({
  createdAt: true,
  updatedAt: true,
});
const doctoravailabiltyslots = doctoravailabilty.pick({
  availableSlots: true,
});
const getAvailabilitydoctorbydate = doctoravailabilty.pick({
  doctorId: true,
  date: true,
});
const updateAvailabilitydoctorbydate = doctoravailabilty.pick({
  doctorId: true,
  date: true,
  availableSlots: true,
});
const deleteAvailabilitydoctorbydate = doctoravailabilty.pick({
  doctorId: true,
  date: true,
});

type createdoctoravailabiltytype = z.infer<typeof createdoctoravailabilty>;
type doctoravailabiltyslotsType = z.infer<typeof doctoravailabiltyslots>;
type getAvailabilitydoctorbydateType = z.infer<
  typeof getAvailabilitydoctorbydate
>;
type updateAvailabilitydoctorbydateType = z.infer<
  typeof updateAvailabilitydoctorbydate
>;
type doctoravailabilityType = z.infer<typeof doctoravailabilty>;
type deleteAvailabilitydoctorbydateType = z.infer<
  typeof deleteAvailabilitydoctorbydate
>;

export {
  doctoravailabilty,
  doctoravailabiltyslots,
  createdoctoravailabilty,
  getAvailabilitydoctorbydate,
  updateAvailabilitydoctorbydate,
  deleteAvailabilitydoctorbydate,
};
export type {
  doctoravailabiltyslotsType,
  doctoravailabilityType,
  createdoctoravailabiltytype,
  getAvailabilitydoctorbydateType,
  updateAvailabilitydoctorbydateType,
  deleteAvailabilitydoctorbydateType,
};
