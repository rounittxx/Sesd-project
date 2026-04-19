import { Router } from "express";
import { PrescriptionController } from "../controllers/PrescriptionController";
import { authRequired, requireRole } from "../middleware/auth";

const router = Router();
const c = new PrescriptionController();

// doctor issues a prescription
router.post("/", authRequired, requireRole("doctor"), c.create);

// patient lists their own prescriptions
router.get("/mine", authRequired, requireRole("patient"), c.mine);

// lookup by appointment (doctor or patient)
router.get("/appointment/:appointmentId", authRequired, c.byAppointment);

export default router;
