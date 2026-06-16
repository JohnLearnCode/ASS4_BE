import { Router } from 'express';
import * as questionControlelr from '../controller/questions';
import { validate } from '../middleware/validate';
import { updateQuestionSchema } from '../validator/questions';
import { isAuthenticated, authenticateJWT, verifyAuthor, requireAuthor } from '../middleware/auth';

const router = Router();

// EJS view routes (session-based)
router.get('/page', isAuthenticated, questionControlelr.renderQuestionList);
router.get('/:id/detail/page', isAuthenticated, questionControlelr.renderQuestionDetail);
router.get('/:id/edit/page', isAuthenticated, questionControlelr.renderUpdateQuestion);

// JSON API routes (JWT-based)
router.get('/:id', authenticateJWT, questionControlelr.getQuestionById);
router.get('/', authenticateJWT, questionControlelr.getAllQuestion);
router.put('/:id', authenticateJWT, requireAuthor, validate(updateQuestionSchema), questionControlelr.updateQuestion);
router.delete('/:id', authenticateJWT, requireAuthor, questionControlelr.deleteQuestion);

export default router;
