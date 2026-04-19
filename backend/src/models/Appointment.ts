import { Schema, model, Document, Types, Model } from "mongoose";

export type AppointmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED";

export interface IAppointment extends Document {
  patientId: Types.ObjectId;
  doctorId: Types.ObjectId;
  slot: Date;
  status: AppointmentStatus;
  reason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new Schema<IAppointment>(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    doctorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    slot: { type: Date, required: true },
    status: {
      type: String,
      enum: ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"],
      default: "PENDING",
      index: true,
    },
    reason: String,
  },
  { timestamps: true }
);

// Prevent a doctor from being double-booked into the same slot.
appointmentSchema.index({ doctorId: 1, slot: 1 }, { unique: true });
appointmentSchema.index({ patientId: 1, createdAt: -1 });

export const AppointmentModel: Model<IAppointment> = model<IAppointment>(
  "Appointment",
  appointmentSchema
);
