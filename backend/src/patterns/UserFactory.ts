import bcrypt from "bcryptjs";
import { IUser, Role } from "../models/User";
import { ApiError } from "../utils/ApiError";

// Factory pattern — we don't want the AuthService to know how to build
// a patient vs a doctor vs an admin. It just says "give me a X" and the
// factory returns a ready-to-save object.

export interface SignupDTO {
  name: string;
  email: string;
  password: string;
  role: Role;
  phone?: string;

  // patient fields
  bloodGroup?: string;
  dob?: string;
  address?: string;

  // doctor fields
  specialisation?: string;
  consultationFee?: number;
  availableDays?: string[];
  licenseNumber?: string;
}

export class UserFactory {
  // returns a plain object ready for UserRepository.create
  static async build(dto: SignupDTO): Promise<Partial<IUser>> {
    if (!dto.email || !dto.password || !dto.name) {
      throw ApiError.badRequest("name, email and password are required");
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const base: Partial<IUser> = {
      name: dto.name,
      email: dto.email.toLowerCase(),
      passwordHash,
      role: dto.role,
      phone: dto.phone,
      active: true,
    };

    switch (dto.role) {
      case "patient":
        return {
          ...base,
          bloodGroup: dto.bloodGroup,
          dob: dto.dob ? new Date(dto.dob) : undefined,
          address: dto.address,
        };

      case "doctor":
        if (!dto.specialisation) {
          throw ApiError.badRequest("doctor needs specialisation");
        }
        if (!dto.consultationFee || dto.consultationFee <= 0) {
          throw ApiError.badRequest("doctor needs a consultationFee > 0");
        }
        return {
          ...base,
          specialisation: dto.specialisation,
          consultationFee: dto.consultationFee,
          availableDays: dto.availableDays ?? [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri",
          ],
          licenseNumber: dto.licenseNumber,
        };

      case "admin":
        return {
          ...base,
          permissions: ["MANAGE_USERS", "VIEW_REPORTS"],
        };

      default:
        throw ApiError.badRequest(`unknown role: ${dto.role}`);
    }
  }
}
