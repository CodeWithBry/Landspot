import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { getUserSettings, updateUserSettings, restoreToDefault, checkPassword, changePassword, getLoginHistory } from "../controllers/settings.controller";

const router = Router();

router.get('/get-user-settings', requireAuth, getUserSettings);
router.get('/get-history', requireAuth, getLoginHistory)
router.post('/check-password', requireAuth, checkPassword);
router.put('/change-password', requireAuth, changePassword);
router.put('/update-user-settings', requireAuth, updateUserSettings);
router.put('/restore-default-settings', requireAuth, restoreToDefault);

export default router;