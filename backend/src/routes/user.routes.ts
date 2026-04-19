import { Router } from "express";
import { UserController } from "../controllers/UserController";
import { authRequired, requireRole } from "../middleware/auth";

const router = Router();
const c = new UserController();

// anyone logged in can browse doctors
router.get("/doctors", authRequired, c.listDoctors);
router.get("/me", authRequired, c.me);

// admin only
router.get("/", authRequired, requireRole("admin"), c.listAll);
router.patch("/:id/deactivate", authRequired, requireRole("admin"), c.deactivate);
router.patch("/:id/reactivate", authRequired, requireRole("admin"), c.reactivate);

export default router;
