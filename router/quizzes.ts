import { Router } from 'express';
import * as quizzesController from '../controller/quizzes';
import { validate } from '../middleware/validate';
import { createQuizzesSchema, updateQuizzesSchema, createMultipleQuestionsSchema } from '../validator/quizzes';
import * as questionController from '../controller/questions'
import { createQuestionSchema } from '../validator/questions'
import { isAuthenticated, authenticateJWT, verifyAdmin, requireAdmin, requireAdminOrTeacher, requireAdminOrQuizOwner } from '../middleware/auth';

const router = Router();

// EJS view routes (session-based)
router.get('/page', isAuthenticated, quizzesController.renderQuizList);
router.get('/create/page', isAuthenticated, quizzesController.renderCreateQuiz);
router.get('/:id/page', isAuthenticated, quizzesController.renderDetailQuiz);    
router.get('/:id/edit/page', isAuthenticated, quizzesController.renderUpdateQuiz);
router.get('/:id/question/create/page', isAuthenticated, questionController.renderCreateQuestion);

// JSON API routes (JWT-based)
router.get('/my/list', authenticateJWT, quizzesController.getMyQuizzes);
router.get('/:id', authenticateJWT, quizzesController.getQuizById);
router.get('/', authenticateJWT, quizzesController.getAllQuizzes);
router.post('/', authenticateJWT, requireAdminOrTeacher, validate(createQuizzesSchema), quizzesController.createQuizzes);
router.put('/:id', authenticateJWT, requireAdminOrQuizOwner, validate(updateQuizzesSchema), quizzesController.updateQuizzes);
router.post('/:id/question', authenticateJWT, validate(createQuestionSchema), questionController.createQuestions);
router.delete('/:id', authenticateJWT, requireAdminOrQuizOwner, quizzesController.deleteQuizzes);
router.post('/:id/questions', authenticateJWT, validate(createMultipleQuestionsSchema), quizzesController.addMultipleQuestionsToQuiz);

export default router;
