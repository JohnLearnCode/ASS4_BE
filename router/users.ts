import { Router } from 'express';
import * as usersController from '../controller/users';
import { validate } from '../middleware/validate';
import { createUserSchema, updateUserSchema } from '../validator/users';
import { authenticateJWT, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticateJWT, requireAdmin, usersController.getAllUsers);
router.get('/:id', authenticateJWT, requireAdmin, usersController.getUserById);
router.post('/', authenticateJWT, requireAdmin, validate(createUserSchema), usersController.createUser);
router.put('/:id', authenticateJWT, requireAdmin, validate(updateUserSchema), usersController.updateUser);
router.delete('/:id', authenticateJWT, requireAdmin, usersController.deleteUser);

export default router;
