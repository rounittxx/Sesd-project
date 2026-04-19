import { Response } from "express";
import { BillingService } from "../services/BillingService";
import { AuthedRequest } from "../middleware/auth";
import { ApiError } from "../utils/ApiError";
import { BillingStrategyKind } from "../models/Bill";

export class BillController {
  constructor(public svc = new BillingService()) {}

  // admin can change the active billing strategy on the fly
  setStrategy = async (req: AuthedRequest, res: Response) => {
    const { kind } = req.body as { kind: BillingStrategyKind };
    if (!kind) throw ApiError.badRequest("kind is required");
    this.svc.setStrategy(kind);
    res.json({ message: `strategy set to ${kind}` });
  };

  mine = async (req: AuthedRequest, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const bills = await this.svc.listForPatient(req.user.id);
    res.json(bills);
  };

  pay = async (req: AuthedRequest, res: Response) => {
    const bill = await this.svc.markPaid(req.params.id);
    res.json(bill);
  };

  revenue = async (_req: AuthedRequest, res: Response) => {
    const total = await this.svc.totalRevenue();
    res.json({ total });
  };
}
