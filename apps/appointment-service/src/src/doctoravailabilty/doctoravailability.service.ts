import {
  createdoctoravailabiltytype,
  doctoravailabilityType,
  doctoravailabilty,
  getAvailabilitydoctorbydateType,
  InternalError,
  updateAvailabilitydoctorbydateType,
  deleteAvailabilitydoctorbydateType,
  NotFoundError,
  createbookingType,
  ConflictError,
  updatebookingType,
} from '@/hrms-server/common';
import DoctorAvailability from './doctoravailabilty.model';
import { ClientSession } from 'mongoose';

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
      throw new NotFoundError(
        'No availability found for the given date and doctor'
      );
    }
    return true;
  }

  async bookSlot(payload: createbookingType): Promise<boolean> {
    const { doctorId, arrival_time, exit_time } = payload;
    const slotDate = new Date(arrival_time);
    slotDate.setUTCHours(0, 0, 0, 0);

    console.log(slotDate);
    const result = await this.db.updateOne(
      {
        doctorId,
        date: slotDate,
        availableSlots: {
          $elemMatch: {
            start: arrival_time,
            end: exit_time,
            booked: false,
          },
        },
      },
      {
        $set: { 'availableSlots.$.booked': true },
      },
      { runValidators: true }
    );

    if (result.modifiedCount === 0) {
      throw new ConflictError(
        'Slot booking failed - may have been taken by another request'
      );
    }
    return true;
  }

  async updatebookSlot(payload: updatebookingType): Promise<boolean> {
    const session = await this.db.startSession();
    try {
      await session.withTransaction(async () => {
        const { doctorId, old_arrival_time, old_exit_time } = payload;
        const body = {
          doctorId,
          arrival_time: old_arrival_time,
          exit_time: old_exit_time,
        };
        const res = await this.releaseslot(body,session);
        if (!res) {
          throw new InternalError('failed to update the booking');
        }
        const newSlotDate = new Date(payload.arrival_time);
        newSlotDate.setUTCHours(0, 0, 0, 0);

        const bookResult = await this.db.updateOne(
          {
            doctorId: payload.doctorId,
            date: newSlotDate,
            'availableSlots.start': payload.arrival_time,
            'availableSlots.end': payload.exit_time,
            'availableSlots.booked': false,
          },
          {
            $set: { 'availableSlots.$.booked': true },
          },
          { session, runValidators: true }
        );
        if (bookResult.modifiedCount === 0) {
          throw new ConflictError('New slot unavailable');
        }
      });
    } finally {
      await session.endSession();
    }

    return true;
  }

  async releaseslot(payload: createbookingType,session?: ClientSession): Promise<boolean> {
    const date = new Date(payload.arrival_time);

    date.setUTCHours(0, 0, 0, 0);
    const releaseResult = await this.db.updateOne(
      {
        doctorId: payload.doctorId,
        date: date,
        'availableSlots.start': payload.arrival_time,
        'availableSlots.end': payload.exit_time,
        'availableSlots.booked': true,
      },
      {
        $set: { 'availableSlots.$.booked': false },
      },
      {session, runValidators: true }
    );

    if (releaseResult.matchedCount === 0) {
      throw new Error('Old slot not found or already unbooked');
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
