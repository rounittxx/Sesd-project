import { Response } from "express";
import { PrescriptionService } from "../services/PrescriptionService";
import { AuthedRequest } from "../middleware/auth";
import { ApiError } from "../utils/ApiError";

export class PrescriptionController {
  constructor(private svc = new PrescriptionService()) {}

  create = async (req: AuthedRequest, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const p = await this.svc.create(req.user.id, req.body);
    res.status(201).json(p);
  };

  byAppointment = async (req: AuthedRequest, res: Response) => {
    const p = await this.svc.getByAppointment(req.params.appointmentId);
    res.json(p);
  };

  mine = async (req: AuthedRequest, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const list = await this.svc.listForPatient(req.user.id);
    res.json(list);
  };
}
