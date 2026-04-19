import { IUser, UserModel, Role } from "../models/User";
import { IRepository } from "./IRepository";

export class UserRepository
  implements IRepository<IUser, Partial<IUser>, Partial<IUser>>
{
  async findById(id: string): Promise<IUser | null> {
    return UserModel.findById(id);
  }

  async findByEmail(email: string): Promise<IUser | null> {
    return UserModel.findOne({ email: email.toLowerCase() });
  }

  async findOne(query: Record<string, unknown>): Promise<IUser | null> {
    return UserModel.findOne(query);
  }

  async findAll(query: Record<string, unknown> = {}): Promise<IUser[]> {
    return UserModel.find(query).sort({ createdAt: -1 });
  }

  async findDoctors(specialisation?: string): Promise<IUser[]> {
    const q: Record<string, unknown> = { role: "doctor", active: true };
    if (specialisation) q.specialisation = specialisation;
    return UserModel.find(q).sort({ name: 1 });
  }

  async create(data: Partial<IUser>): Promise<IUser> {
    return UserModel.create(data);
  }

  async update(id: string, data: Partial<IUser>): Promise<IUser | null> {
    return UserModel.findByIdAndUpdate(id, data, { new: true });
  }

  async setActive(id: string, active: boolean): Promise<IUser | null> {
    return UserModel.findByIdAndUpdate(id, { active }, { new: true });
  }

  async delete(id: string): Promise<boolean> {
    const res = await UserModel.findByIdAndDelete(id);
    return !!res;
  }

  async countByRole(role: Role): Promise<number> {
    return UserModel.countDocuments({ role });
  }
}
