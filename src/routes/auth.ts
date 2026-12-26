import express from 'express';
import { login, register, logout, getMe } from '../controllers/authController';
import { verifyTokenIfPresent } from '../middleware/verifyToken';
const router = express.Router();

router.get('/me', verifyTokenIfPresent, getMe);
router.post('/login', login);
router.post('/register', register);
router.post('/logout', logout);

export default router;
