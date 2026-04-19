import { Response } from "express";
import { AppointmentService } from "../services/AppointmentService";
import { AuthedRequest } from "../middleware/auth";
import { ApiError } from "../utils/ApiError";

export class AppointmentController {
  constructor(private svc = new AppointmentService()) {}

  book = async (req: AuthedRequest, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const appt = await this.svc.book(req.user.id, req.body);
    res.status(201).json(appt);
  };

  cancel = async (req: AuthedRequest, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const appt = await this.svc.cancel(req.params.id, req.user.id);
    res.json(appt);
  };

  complete = async (req: AuthedRequest, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const appt = await this.svc.markCompleted(req.params.id, req.user.id);
    res.json(appt);
  };

  listMine = async (req: AuthedRequest, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const appts = await this.svc.listForUser(req.user.id, req.user.role);
    res.json(appts);
  };

  today = async (req: AuthedRequest, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const appts = await this.svc.todayForDoctor(req.user.id);
    res.json(appts);
  };
}
