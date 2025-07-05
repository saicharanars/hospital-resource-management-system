import {
  appointment,
  appointmentType,
  ConflictError,
  createappointmentType,
  appointmentidType,
  InternalError,
  updateappointmentidType,
  updatebookingType,
  getappointmentdoctorType,
  getappointmentsType,
  getappointments,
  getappointmentpatientType,
} from '@/hrms-server/common';
import Appointment from './appointment.model';
import DoctorAvailabilityService from '../doctoravailabilty/doctoravailability.service';

export default class DoctorAppointmentService {
  private db: typeof Appointment;
  private availabiltyservice: DoctorAvailabilityService;

  constructor() {
    this.db = Appointment;
    this.availabiltyservice = new DoctorAvailabilityService();
  }

  async createAppointment(
    payload: createappointmentType
  ): Promise<appointmentType> {
    const { doctorId, patientId, arrival_time, exit_time } = payload;
    const book = { doctorId, arrival_time, exit_time };
    await this.availabiltyservice.bookSlot(book);
    const res = await this.db.create({
      ...book,
      patientId,
      status: 'scheduled',
    });

    if (!res) {
      throw new InternalError(
        'Doctor Appointment creation failed: database returned no data'
      );
    }
    console.log(res.toObject());
    return appointment.parse(res.toObject());
  }
  async getAppointentById(
    payload: appointmentidType
  ): Promise<appointmentType> {
    const { _id } = payload;
    const res = await this.db.findById(_id);
    if (!res) {
      throw new ConflictError('appointment with this id doesnt exist');
    }
    console.log(res);
    return appointment.parse(res.toObject());
  }
  async updateAppointment(
    payload: updateappointmentidType
  ): Promise<appointmentType> {
    const { _id, arrival_time, exit_time } = payload;
    const session = await this.db.startSession();
    try {
      return await session.withTransaction(async () => {
        const booking = await this.getAppointentById({ _id });
        const updateSlotPayload: updatebookingType = {
          doctorId: booking.doctorId,
          old_arrival_time: booking.arrival_time,
          old_exit_time: booking.exit_time,
          arrival_time,
          exit_time,
        };
        await this.availabiltyservice.updatebookSlot(updateSlotPayload);
        const updated = await this.db.findByIdAndUpdate(
          _id,
          { $set: { arrival_time, exit_time, updatedAt: new Date() } },
          { session, new: true, runValidators: true }
        );

        if (!updated) throw new InternalError('Update failed');
        return appointment.parse(updated.toObject());
      });
    } finally {
      await session.endSession();
    }
  }
  async deleteAppointment(payload: appointmentidType): Promise<boolean> {
    const session = await this.db.startSession();
    try {
      return await session.withTransaction(async () => {
        const booking = await this.getAppointentById({ _id: payload._id });
        if (!booking) {
          throw new ConflictError('Booking not found');
        }
        const slot = {
          doctorId: booking.doctorId,
          arrival_time: booking.arrival_time,
          exit_time: booking.exit_time,
        };

        await this.availabiltyservice.releaseslot(slot, session);
        await this.db.deleteOne({ _id: payload._id });
        return true;
      });
    } finally {
      await session.endSession();
    }
  }

  async getAppointentsByDoctor(
    payload: getappointmentdoctorType,
    skip?: number,
    limit?: number
  ): Promise<getappointmentsType> {
    const { doctorId } = payload;
    const [total, items] = await Promise.all([
      this.db.countDocuments({ doctorId }),
      this.db
        .find({ doctorId })
        .skip(skip || 0)
        .limit(limit || 10),
    ]);
    if (total == 0 || !items) {
      throw new ConflictError('appointments with this doctorid doesnt exist');
    }
    const transformedItems = items.map((doc) => {
      const obj = doc.toObject(); // This extracts the _doc data properly

      return {
        ...obj,
        _id: String(obj._id), // Convert ObjectId to string
      };
    });

    console.log(transformedItems);
    const result = { items: transformedItems, count: total };
    return getappointments.parse(result);
  }

  async getAppointentsByPatient(
    payload: getappointmentpatientType,
    skip?: number,
    limit?: number
  ) {
    const { patientId } = payload;
    const [total, items] = await Promise.all([
      this.db.countDocuments({ patientId }),
      this.db
        .find({ patientId })
        .skip(skip || 0)
        .limit(limit || 10),
    ]);
    if (total == 0 || !items) {
      throw new ConflictError('appointments with this patientId doesnt exist');
    }
    console.log(items, total);

    const transformedItems = items.map((item) => ({
      ...item,
      _id: item._id.toString(),
    }));
    console.log(transformedItems);
    // const result = { items: transformedItems, count: total };
    // return result;
  }
}
