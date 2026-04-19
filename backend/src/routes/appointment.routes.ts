import { Router } from "express";
import { AppointmentController } from "../controllers/AppointmentController";
import { authRequired, requireRole } from "../middleware/auth";

const router = Router();
const c = new AppointmentController();

// patient books
router.post("/", authRequired, requireRole("patient"), c.book);

// list appointments for the logged-in user (works for all roles)
router.get("/mine", authRequired, c.listMine);

// today's schedule (doctor)
router.get("/today", authRequired, requireRole("doctor"), c.today);

// cancel (patient or doctor who owns the appointment)
router.patch("/:id/cancel", authRequired, c.cancel);

// complete (doctor only)
router.patch("/:id/complete", authRequired, requireRole("doctor"), c.complete);

export default router;
