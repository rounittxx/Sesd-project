import { Router } from "express";
import { BillController } from "../controllers/BillController";
import { authRequired, requireRole } from "../middleware/auth";

const router = Router();
export const billController = new BillController(); // exported so we can wire observer to same instance
const c = billController;

// patient sees their bills
router.get("/mine", authRequired, requireRole("patient"), c.mine);

// "pay" the bill (just flips the paid flag)
router.patch("/:id/pay", authRequired, c.pay);

// admin-only
router.post("/strategy", authRequired, requireRole("admin"), c.setStrategy);
router.get("/revenue", authRequired, requireRole("admin"), c.revenue);

export default router;
