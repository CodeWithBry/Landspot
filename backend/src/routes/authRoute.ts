import { Router } from "express";
import { follow, getProfile, getUser, getUserListingsPreview, getUserProfilePreview, getUsers, login, logOut, register, searchUsers, unFollow, updateProfile } from "../controllers/auth.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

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