import { Request, Response } from "express";
import { AuthService } from "../services/AuthService";
import { AuthedRequest } from "../middleware/auth";

// Controllers are thin — they just call the service and return JSON.
export class AuthController {
  constructor(private svc = new AuthService()) {}

  signup = async (req: Request, res: Response) => {
    const out = await this.svc.register(req.body);
    res.status(201).json(out);
  };

  login = async (req: Request, res: Response) => {
    const out = await this.svc.login(req.body);
    res.json(out);
  };

  me = async (req: AuthedRequest, res: Response) => {
    res.json({ user: req.user });
  };

  adminCreateUser = async (req: Request, res: Response) => {
    const u = await this.svc.createByAdmin(req.body);
    res.status(201).json(u);
  };
}
