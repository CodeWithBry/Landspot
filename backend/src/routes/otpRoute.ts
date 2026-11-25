import { Router } from "express";
import { confirmOTP, sendOTPToMail } from "../controllers/otp.controller";
import { requireAuth } from "../middleware/auth.middleware";
const router = Router();

router.get("/send-otp", requireAuth, sendOTPToMail);
router.post("/confirm", confirmOTP);

export default router;