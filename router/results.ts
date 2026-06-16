import { Router } from 'express';
import * as resultsController from '../controller/results';
import { validate } from '../middleware/validate';
import { submitResultSchema } from '../validator/results';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.post('/', authenticateJWT, validate(submitResultSchema), resultsController.submitResult);
router.get('/me', authenticateJWT, resultsController.getMyResults);
router.get('/stats', authenticateJWT, resultsController.getMyStats);
router.get('/quiz/:quizId', authenticateJWT, resultsController.getResultsByQuiz);
router.get('/leaderboard', authenticateJWT, resultsController.getLeaderboard);
router.get('/', authenticateJWT, resultsController.getAllResults);
router.get('/:id', authenticateJWT, resultsController.getResultById);

export default router;
