import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { UserRepository } from "../repositories/UserRepository";
import { SignupDTO, UserFactory } from "../patterns/UserFactory";
import { ApiError } from "../utils/ApiError";
import { NotificationHub } from "../patterns/NotificationHub";
import { IUser } from "../models/User";

export interface LoginDTO {
  email: string;
  password: string;
}

export class AuthService {
  constructor(private users = new UserRepository()) {}

  private signToken(user: IUser) {
    return jwt.sign(
      { sub: String(user._id), role: user.role, email: user.email },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn } as jwt.SignOptions
    );
  }

  async register(dto: SignupDTO) {
    // don't let just anyone create an admin from the signup page
    if (dto.role === "admin") {
      throw ApiError.forbidden("admins must be created by another admin");
    }

    const existing = await this.users.findByEmail(dto.email);
    if (existing) {
      throw ApiError.conflict("email already in use");
    }

    const data = await UserFactory.build(dto);
    const user = await this.users.create(data);

    NotificationHub.getInstance().publish("USER_REGISTERED", {
      userId: String(user._id),
      role: user.role,
    });

    return {
      token: this.signToken(user),
      user: user.toSafeJSON(),
    };
  }

  async login(dto: LoginDTO) {
    if (!dto.email || !dto.password) {
      throw ApiError.badRequest("email and password are required");
    }

    const user = await this.users.findByEmail(dto.email);
    if (!user || !user.active) {
      throw ApiError.unauthorized("invalid credentials");
    }

    const ok = await user.comparePassword(dto.password);
    if (!ok) throw ApiError.unauthorized("invalid credentials");

    return {
      token: this.signToken(user),
      user: user.toSafeJSON(),
    };
  }

  // Used by admins to onboard doctors/admins after login.
  async createByAdmin(dto: SignupDTO) {
    const existing = await this.users.findByEmail(dto.email);
    if (existing) throw ApiError.conflict("email already in use");
    const data = await UserFactory.build(dto);
    const user = await this.users.create(data);
    return user.toSafeJSON();
  }
}
