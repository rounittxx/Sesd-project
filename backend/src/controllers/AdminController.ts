import { Response } from "express";
import { AuthedRequest } from "../middleware/auth";
import { UserRepository } from "../repositories/UserRepository";
import { AppointmentService } from "../services/AppointmentService";
import { BillingService } from "../services/BillingService";
import { readInbox } from "../patterns/NotificationHub";
import { ApiError } from "../utils/ApiError";

// Analytics + misc admin endpoints
export class AdminController {
  constructor(
    private users = new UserRepository(),
    private appts = new AppointmentService(),
    private bills = new BillingService()
  ) {}

  dashboard = async (_req: AuthedRequest, res: Response) => {
    const [patients, doctors, pending, confirmed, completed, cancelled, revenue] =
      await Promise.all([
        this.users.countByRole("patient"),
        this.users.countByRole("doctor"),
        this.appts.countByStatus("PENDING"),
        this.appts.countByStatus("CONFIRMED"),
        this.appts.countByStatus("COMPLETED"),
        this.appts.countByStatus("CANCELLED"),
        this.bills.totalRevenue(),
      ]);

    res.json({
      users: { patients, doctors },
      appointments: { pending, confirmed, completed, cancelled },
      revenue,
    });
  };

  // everyone can read their own inbox
  inbox = async (req: AuthedRequest, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    res.json(readInbox(req.user.id));
  };
}
