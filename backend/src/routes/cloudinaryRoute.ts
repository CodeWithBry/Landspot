import { Router } from "express";
import { requireRole } from "../middleware/roleGuard";
import { requireAuth } from "../middleware/auth.middleware";
import { uploadFiles, uploadProfile, uploadBanner, deleteProfilePhoto, deleteBannerPhoto } from "../controllers/cloudinary.controller";
import { upload } from "../middleware/cloudinary.middleware";

const router = Router();

router.post('/upload', requireAuth, requireRole('agent'), upload.array('images', 10), uploadFiles);
router.delete('/delete-profile/:profile_id', requireAuth, deleteProfilePhoto);
router.delete('/delete-banner/:profile_id', requireAuth, deleteBannerPhoto);
router.post("/upload-profile/:profile_id", requireAuth, upload.single('image'), uploadProfile);
router.post("/upload-banner/:profile_id", requireAuth, upload.single('image'), uploadBanner);

export default router; 