import { Router } from 'express';
import * as authController from '../controller/auth';
import { validate } from '../middleware/validate';
import { loginSchema, registerSchema } from '../validator/auth';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/logout', authenticateJWT, authController.logout);
router.get('/me', authController.me);
router.post('/refresh', authController.refreshToken);

export default router;
