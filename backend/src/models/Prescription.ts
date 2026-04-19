import { Schema, model, Document, Types, Model } from "mongoose";

export interface IPrescription extends Document {
  appointmentId: Types.ObjectId;
  medicines: string[];
  notes?: string;
  issuedAt: Date;
}

const prescriptionSchema = new Schema<IPrescription>({
  appointmentId: {
    type: Schema.Types.ObjectId,
    ref: "Appointment",
    required: true,
    unique: true,
    index: true,
  },
  medicines: { type: [String], default: [] },
  notes: String,
  issuedAt: { type: Date, default: Date.now },
});

export const PrescriptionModel: Model<IPrescription> = model<IPrescription>(
  "Prescription",
  prescriptionSchema
);
