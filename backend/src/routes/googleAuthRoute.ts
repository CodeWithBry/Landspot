import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import {cancelGoogleConfirmation, googleCallBack, googleLogIn, linkGoogleAccount, linkWithGoogle, registerWithGoogle } from "../controllers/googleOAuth.controller";

const router = Router();
router.post('/link/confirm', requireAuth, linkGoogleAccount);
router.get('/link-with-google/:purpose', requireAuth, linkWithGoogle);
router.get('/', googleLogIn);
router.get('/callback', googleCallBack);
router.post('/register', registerWithGoogle);
router.delete('/cancel-confirmation', cancelGoogleConfirmation);

export default router;