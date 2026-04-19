import { IAppointment } from "../models/Appointment";
import { IUser } from "../models/User";
import { BillingStrategyKind } from "../models/Bill";

// Strategy pattern — different ways of calculating the bill.
// The BillingService holds a reference to one of these and calls calculate().

export interface BillingStrategy {
  kind: BillingStrategyKind;
  calculate(appointment: IAppointment, doctor: IUser): number;
}

// Regular first-time consultation, full fee.
export class ConsultationStrategy implements BillingStrategy {
  kind: BillingStrategyKind = "consultation";
  calculate(_appt: IAppointment, doctor: IUser): number {
    return doctor.consultationFee ?? 500;
  }
}

// Follow-up visit, 50% of the consultation fee.
export class FollowUpStrategy implements BillingStrategy {
  kind: BillingStrategyKind = "followUp";
  calculate(_appt: IAppointment, doctor: IUser): number {
    const fee = doctor.consultationFee ?? 500;
    return Math.round(fee * 0.5);
  }
}

// Insurance covers 80%, patient only owes the remaining 20%.
export class InsuranceCoveredStrategy implements BillingStrategy {
  kind: BillingStrategyKind = "insurance";
  calculate(_appt: IAppointment, doctor: IUser): number {
    const fee = doctor.consultationFee ?? 500;
    return Math.round(fee * 0.2);
  }
}

// Small helper to pick a strategy from a string (e.g. from the request body).
export function strategyFromKind(kind: BillingStrategyKind): BillingStrategy {
  switch (kind) {
    case "consultation":
      return new ConsultationStrategy();
    case "followUp":
      return new FollowUpStrategy();
    case "insurance":
      return new InsuranceCoveredStrategy();
  }
}
