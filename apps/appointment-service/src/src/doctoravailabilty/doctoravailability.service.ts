import {
  createdoctoravailabiltytype,
  doctoravailabilityType,
  doctoravailabilty,
  getAvailabilitydoctorbydateType,
  InternalError,
  updateAvailabilitydoctorbydateType,
  deleteAvailabilitydoctorbydateType,
  NotFoundError,
} from '@/hrms-server/common';
import DoctorAvailability from './doctoravailabilty.model';

export default class DoctorAvailabilityService {
  private db: typeof DoctorAvailability;

  constructor() {
    this.db = DoctorAvailability;
  }

  async createAvailability(
    payload: createdoctoravailabiltytype
  ): Promise<doctoravailabilityType> {
    const availability = new this.db({
      ...payload,
    });
    const res = await availability.save();
    if (!res) {
      throw new InternalError(
        'Doctor Availabilty creation failed: database returned no data'
      );
    }
    const plainobject = res.toObject();

    return doctoravailabilty.parse(plainobject);
  }

  async getAvailability(
    payload: getAvailabilitydoctorbydateType
  ): Promise<doctoravailabilityType | null> {
    const { doctorId, date } = payload;
    const res = await this.db.findOne({
      doctorId,
      date: {
        $gte: new Date(date.setHours(0, 0, 0, 0)),
        $lt: new Date(date.setHours(24, 0, 0, 0)),
      },
    });
    if (!res) {
      return null;
    }
    return doctoravailabilty.parse(res);
  }

  async updateAvailability(
    payload: updateAvailabilitydoctorbydateType
  ): Promise<doctoravailabilityType> {
    const { doctorId, date, availableSlots } = payload;

    const availability = await this.db.findOneAndUpdate(
      {
        doctorId,
        date: {
          $gte: new Date(date.setHours(0, 0, 0, 0)),
          $lt: new Date(date.setHours(24, 0, 0, 0)),
        },
      },
      { availableSlots },
      { new: true, runValidators: true }
    );

    if (!availability) {
      throw new InternalError('failed to update records');
    }

    return doctoravailabilty.parse(availability.toObject());
  }

  async deleteAvailability(payload: deleteAvailabilitydoctorbydateType) {
    const { doctorId, date } = payload;
    const deleteavailability = await this.db.findOneAndDelete({
      doctorId,
      date,
    });
    if (!deleteavailability) {
      throw new NotFoundError('No availability found for the given date and doctor');
    }
    return true;
  }

  // // Book a specific time slot
  // async bookSlot(doctorId: string, date: Date, time: Date) {
  //     try {
  //         const availability = await this.getAvailability(doctorId, date);
  //         if (!availability) {
  //             throw new Error('No availability found for the given date and doctor');
  //         }
  //         const slot = availability.availableSlots.find(slot =>
  //             slot.start <= time && slot.end > time && !slot.booked
  //         );
  //         if (!slot) {
  //             throw new Error('Time slot is not available or already booked');
  //         }
  //         slot.booked = true;
  //         return await availability.save();
  //     } catch (error) {
  //         throw error;
  //     }
  // }
}
