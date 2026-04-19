import { Schema, model, Document, Model } from "mongoose";
import bcrypt from "bcryptjs";

export type Role = "patient" | "doctor" | "admin";

/**
 * IUser is the shape of the user document at rest.
 * Keeping it in an interface separates the domain contract from Mongoose.
 */
export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  phone?: string;
  active: boolean;

  // patient-only
  bloodGroup?: string;
  dob?: Date;
  address?: string;

  // doctor-only
  specialisation?: string;
  consultationFee?: number;
  availableDays?: string[];
  licenseNumber?: string;

  // admin-only
  permissions?: string[];

  createdAt: Date;
  updatedAt: Date;

  comparePassword(plain: string): Promise<boolean>;
  toSafeJSON(): Record<string, unknown>;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["patient", "doctor", "admin"],
      required: true,
      index: true,
    },
    phone: String,
    active: { type: Boolean, default: true },

    bloodGroup: String,
    dob: Date,
    address: String,

    specialisation: String,
    consultationFee: Number,
    availableDays: [String],
    licenseNumber: String,

    permissions: [String],
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = function (plain: string) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.methods.toSafeJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.__v;
  return obj;
};

export const UserModel: Model<IUser> = model<IUser>("User", userSchema);
