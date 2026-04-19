import { Schema, model, Document, Types, Model } from "mongoose";

export type BillingStrategyKind = "consultation" | "followUp" | "insurance";

export interface IBill extends Document {
  appointmentId: Types.ObjectId;
  amount: number;
  currency: string;
  strategy: BillingStrategyKind;
  paid: boolean;
  issuedAt: Date;
}

const billSchema = new Schema<IBill>({
  appointmentId: {
    type: Schema.Types.ObjectId,
    ref: "Appointment",
    required: true,
    unique: true,
    index: true,
  },
  amount: { type: Number, required: true },
  currency: { type: String, default: "INR" },
  strategy: {
    type: String,
    enum: ["consultation", "followUp", "insurance"],
    required: true,
  },
  paid: { type: Boolean, default: false },
  issuedAt: { type: Date, default: Date.now },
});

export const BillModel: Model<IBill> = model<IBill>("Bill", billSchema);
