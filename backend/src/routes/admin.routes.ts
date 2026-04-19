import { Router } from "express";
import { AdminController } from "../controllers/AdminController";
import { authRequired, requireRole } from "../middleware/auth";

const router = Router();
const c = new AdminController();

router.get("/dashboard", authRequired, requireRole("admin"), c.dashboard);
router.get("/inbox", authRequired, c.inbox);

export default router;
