import { Router } from "express";
import { AuthController } from "../controllers/AuthController";
import { authRequired, requireRole } from "../middleware/auth";

const router = Router();
const c = new AuthController();

router.post("/signup", c.signup);
router.post("/login", c.login);
router.get("/me", authRequired, c.me);

// admin creates a doctor/admin account
router.post("/admin/create", authRequired, requireRole("admin"), c.adminCreateUser);

export default router;
