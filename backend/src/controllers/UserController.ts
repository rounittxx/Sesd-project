import { Request, Response } from "express";
import { UserRepository } from "../repositories/UserRepository";
import { AuthedRequest } from "../middleware/auth";
import { ApiError } from "../utils/ApiError";

export class UserController {
  constructor(private users = new UserRepository()) {}

  // public: list of active doctors (optionally filtered by specialisation)
  listDoctors = async (req: Request, res: Response) => {
    const { specialisation } = req.query;
    const docs = await this.users.findDoctors(
      typeof specialisation === "string" ? specialisation : undefined
    );
    res.json(docs.map((d) => d.toSafeJSON()));
  };

  // admin-only: see everyone
  listAll = async (_req: Request, res: Response) => {
    const users = await this.users.findAll();
    res.json(users.map((u) => u.toSafeJSON()));
  };

  me = async (req: AuthedRequest, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const u = await this.users.findById(req.user.id);
    if (!u) throw ApiError.notFound("user not found");
    res.json(u.toSafeJSON());
  };

  deactivate = async (req: Request, res: Response) => {
    const u = await this.users.setActive(req.params.id, false);
    if (!u) throw ApiError.notFound();
    res.json(u.toSafeJSON());
  };

  reactivate = async (req: Request, res: Response) => {
    const u = await this.users.setActive(req.params.id, true);
    if (!u) throw ApiError.notFound();
    res.json(u.toSafeJSON());
  };
}
