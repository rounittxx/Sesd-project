import { PrescriptionModel, IPrescription } from "../models/Prescription";
import { IRepository } from "./IRepository";

export class PrescriptionRepository
  implements
    IRepository<IPrescription, Partial<IPrescription>, Partial<IPrescription>>
{
  async findById(id: string): Promise<IPrescription | null> {
    return PrescriptionModel.findById(id);
  }

  async findOne(query: Record<string, unknown>): Promise<IPrescription | null> {
    return PrescriptionModel.findOne(query);
  }

  async findAll(query: Record<string, unknown> = {}): Promise<IPrescription[]> {
    return PrescriptionModel.find(query).sort({ issuedAt: -1 });
  }

  async findByAppointment(appointmentId: string): Promise<IPrescription | null> {
    return PrescriptionModel.findOne({ appointmentId });
  }

  async create(data: Partial<IPrescription>): Promise<IPrescription> {
    return PrescriptionModel.create(data);
  }

  async update(
    id: string,
    data: Partial<IPrescription>
  ): Promise<IPrescription | null> {
    return PrescriptionModel.findByIdAndUpdate(id, data, { new: true });
  }

  async delete(id: string): Promise<boolean> {
    const res = await PrescriptionModel.findByIdAndDelete(id);
    return !!res;
  }
}
