import { BillRepository } from "../repositories/BillRepository";
import { AppointmentRepository } from "../repositories/AppointmentRepository";
import { UserRepository } from "../repositories/UserRepository";
import {
  BillingStrategy,
  ConsultationStrategy,
  strategyFromKind,
} from "../patterns/BillingStrategy";
import { NotificationHub } from "../patterns/NotificationHub";
import { ApiError } from "../utils/ApiError";
import { BillingStrategyKind } from "../models/Bill";
import { logger } from "../utils/logger";

// This service holds a strategy instance and uses it to calculate amounts.
// The strategy can be swapped at runtime (via setStrategy).
export class BillingService {
  private strategy: BillingStrategy;

  constructor(
    private bills = new BillRepository(),
    private appts = new AppointmentRepository(),
    private users = new UserRepository()
  ) {
    this.strategy = new ConsultationStrategy(); // default
  }

  setStrategy(kind: BillingStrategyKind) {
    this.strategy = strategyFromKind(kind);
  }

  // called from the Observer when an appointment gets completed
  async generateForAppointment(appointmentId: string) {
    const existing = await this.bills.findByAppointment(appointmentId);
    if (existing) return existing; // already billed, don't duplicate

    const appt = await this.appts.findById(appointmentId);
    if (!appt) throw ApiError.notFound("appointment not found");
    if (appt.status !== "COMPLETED") {
      throw ApiError.badRequest("appointment is not completed yet");
    }

    const doctor = await this.users.findById(String(appt.doctorId));
    if (!doctor) throw ApiError.notFound("doctor not found for appointment");

    const amount = this.strategy.calculate(appt, doctor);

    const bill = await this.bills.create({
      appointmentId: appt._id as any,
      amount,
      currency: "INR",
      strategy: this.strategy.kind,
      paid: false,
      issuedAt: new Date(),
    });

    logger.info("bill generated", {
      appointmentId,
      amount,
      strategy: this.strategy.kind,
    });
    return bill;
  }

  async markPaid(id: string) {
    const bill = await this.bills.findById(id);
    if (!bill) throw ApiError.notFound("bill not found");
    return this.bills.markPaid(id);
  }

  async listForPatient(patientId: string) {
    const appts = await this.appts.findByPatient(patientId);
    const ids = appts.map((a) => a._id);
    return this.bills.findAll({ appointmentId: { $in: ids } });
  }

  async totalRevenue() {
    return this.bills.totalRevenue();
  }
}

// Wire the service to the NotificationHub so it reacts to completion events.
// This is where the Observer pattern "pays off" — the AppointmentService
// doesn't need to know that billing exists.
export function wireBillingObserver(billing: BillingService) {
  NotificationHub.getInstance().subscribe("APPOINTMENT_COMPLETED", async (p) => {
    const payload = p as { appointmentId: string };
    try {
      await billing.generateForAppointment(payload.appointmentId);
    } catch (err) {
      logger.error("failed to auto-generate bill", err);
    }
  });
}
