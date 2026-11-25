import { Router } from "express";
import { follow, getProfile, getUser, getUserListingsPreview, getUserProfilePreview, getUsers, login, logOut, register, searchUsers, unFollow, updateProfile } from "../controllers/auth.controller";
import { requireAuth } from "../middleware/auth.middleware";
import GoogleAuthRouter from "./googleAuthRoute";
import { testFunc } from "../controllers/test.controller";

const router = Router();

router.use("/google", GoogleAuthRouter);
router.get("/test", testFunc);
router.post('/register', register);
router.post('/login', login);
router.get('/logout', logOut);
router.get('/get-user', requireAuth, getUser);
router.post('/search-users/:query', searchUsers);
router.get('/get-profile', requireAuth, getProfile);
router.post('/get-users', getUsers);
router.post('/update-profile', requireAuth, updateProfile);
router.post('/get-user-profile-preview/:target_profile_id', requireAuth, getUserProfilePreview);
router.post('/get-user-listings-preview/:user_id', requireAuth, getUserListingsPreview);
router.post('/follow', follow);
router.post('/unfollow', unFollow);

export default router;