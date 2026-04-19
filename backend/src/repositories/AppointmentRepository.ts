import {
  AppointmentModel,
  IAppointment,
  AppointmentStatus,
} from "../models/Appointment";
import { IRepository } from "./IRepository";

export class AppointmentRepository
  implements
    IRepository<IAppointment, Partial<IAppointment>, Partial<IAppointment>>
{
  async findById(id: string): Promise<IAppointment | null> {
    return AppointmentModel.findById(id)
      .populate("patientId", "name email phone")
      .populate("doctorId", "name email specialisation consultationFee");
  }

  async findOne(query: Record<string, unknown>): Promise<IAppointment | null> {
    return AppointmentModel.findOne(query);
  }

  async findAll(query: Record<string, unknown> = {}): Promise<IAppointment[]> {
    return AppointmentModel.find(query)
      .sort({ slot: 1 })
      .populate("patientId", "name email phone")
      .populate("doctorId", "name email specialisation consultationFee");
  }

  async findByPatient(patientId: string): Promise<IAppointment[]> {
    return this.findAll({ patientId });
  }

  async findByDoctor(
    doctorId: string,
    status?: AppointmentStatus
  ): Promise<IAppointment[]> {
    const q: Record<string, unknown> = { doctorId };
    if (status) q.status = status;
    return this.findAll(q);
  }

  async findConflict(
    doctorId: string,
    slot: Date
  ): Promise<IAppointment | null> {
    return AppointmentModel.findOne({
      doctorId,
      slot,
      status: { $in: ["PENDING", "CONFIRMED"] },
    });
  }

  async create(data: Partial<IAppointment>): Promise<IAppointment> {
    return AppointmentModel.create(data);
  }

  async update(
    id: string,
    data: Partial<IAppointment>
  ): Promise<IAppointment | null> {
    return AppointmentModel.findByIdAndUpdate(id, data, { new: true });
  }

  async updateStatus(
    id: string,
    status: AppointmentStatus
  ): Promise<IAppointment | null> {
    return AppointmentModel.findByIdAndUpdate(id, { status }, { new: true });
  }

  async delete(id: string): Promise<boolean> {
    const res = await AppointmentModel.findByIdAndDelete(id);
    return !!res;
  }

  async countByStatus(
    status: AppointmentStatus
  ): Promise<number> {
    return AppointmentModel.countDocuments({ status });
  }
}
