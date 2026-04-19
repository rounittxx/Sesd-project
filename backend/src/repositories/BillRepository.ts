import { BillModel, IBill } from "../models/Bill";
import { IRepository } from "./IRepository";

export class BillRepository
  implements IRepository<IBill, Partial<IBill>, Partial<IBill>>
{
  async findById(id: string): Promise<IBill | null> {
    return BillModel.findById(id);
  }

  async findOne(query: Record<string, unknown>): Promise<IBill | null> {
    return BillModel.findOne(query);
  }

  async findAll(query: Record<string, unknown> = {}): Promise<IBill[]> {
    return BillModel.find(query).sort({ issuedAt: -1 });
  }

  async findByAppointment(appointmentId: string): Promise<IBill | null> {
    return BillModel.findOne({ appointmentId });
  }

  async create(data: Partial<IBill>): Promise<IBill> {
    return BillModel.create(data);
  }

  async update(id: string, data: Partial<IBill>): Promise<IBill | null> {
    return BillModel.findByIdAndUpdate(id, data, { new: true });
  }

  async markPaid(id: string): Promise<IBill | null> {
    return BillModel.findByIdAndUpdate(id, { paid: true }, { new: true });
  }

  async delete(id: string): Promise<boolean> {
    const r = await BillModel.findByIdAndDelete(id);
    return !!r;
  }

  async totalRevenue(): Promise<number> {
    const res = await BillModel.aggregate([
      { $match: { paid: true } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    return res[0]?.total ?? 0;
  }
}
