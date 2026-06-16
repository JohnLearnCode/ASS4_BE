import { Request, Response, NextFunction } from 'express';
import { ResponseHelper } from '../utils/response';
import { AuthMessage } from '../types/auth/enums';
import { StatusCodes } from 'http-status-codes';
import { QuestionModel } from '../models/questions';
import { findQuizzesById } from '../models/quizzes';
import { verifyToken } from '../utils/jwt';

// ============ Session-based middleware (for EJS views) ============

export const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  const userId = (req.session as any).userId;
  if (!userId) {
    return ResponseHelper.error(res, AuthMessage.NOT_AUTHENTICATED, undefined, StatusCodes.UNAUTHORIZED);
  }
  next();
};

export const isAdmin = (req: Request, res: Response, next: NextFunction) => {
  const role = (req.session as any).role;
  if (role !== 'admin') {
    return ResponseHelper.error(res, AuthMessage.FORBIDDEN, undefined, StatusCodes.FORBIDDEN);
  }
  next();
};

export const verifyAdmin = (req: Request, res: Response, next: NextFunction) => {
  const userId = (req.session as any).userId;
  if (!userId) {
    return ResponseHelper.error(res, AuthMessage.NOT_AUTHENTICATED, undefined, StatusCodes.UNAUTHORIZED);
  }
  const role = (req.session as any).role;
  if (role !== 'admin') {
    return ResponseHelper.error(res, AuthMessage.FORBIDDEN, undefined, StatusCodes.FORBIDDEN);
  }
  next();
};

export const verifyAuthor = async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req.session as any).userId;
  if (!userId) {
    return ResponseHelper.error(res, AuthMessage.NOT_AUTHENTICATED, undefined, StatusCodes.UNAUTHORIZED);
  }
  try {
    const question = await QuestionModel.findById(req.params.id);
    if (!question) {
      return ResponseHelper.error(res, 'Không tìm thấy câu hỏi', undefined, StatusCodes.NOT_FOUND);
    }
    const quiz = await findQuizzesById(question.quiz.toString());
    if (!quiz || quiz.createdBy.toString() !== userId) {
      return ResponseHelper.error(res, AuthMessage.FORBIDDEN, undefined, StatusCodes.FORBIDDEN);
    }
    next();
  } catch (error) {
    next(error);
  }
};

// ============ JWT-based middleware (for JSON API / React) ============

export const authenticateJWT = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return ResponseHelper.error(res, AuthMessage.NOT_AUTHENTICATED, undefined, StatusCodes.UNAUTHORIZED);
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);
    req.currentUser = { userId: decoded.userId, email: decoded.email, role: decoded.role };
    next();
  } catch {
    return ResponseHelper.error(res, AuthMessage.NOT_AUTHENTICATED, undefined, StatusCodes.UNAUTHORIZED);
  }
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.currentUser || req.currentUser.role !== 'admin') {
    return ResponseHelper.error(res, AuthMessage.FORBIDDEN, undefined, StatusCodes.FORBIDDEN);
  }
  next();
};

export const requireAuthor = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.currentUser) {
    return ResponseHelper.error(res, AuthMessage.NOT_AUTHENTICATED, undefined, StatusCodes.UNAUTHORIZED);
  }
  try {
    const question = await QuestionModel.findById(req.params.id);
    if (!question) {
      return ResponseHelper.error(res, 'Không tìm thấy câu hỏi', undefined, StatusCodes.NOT_FOUND);
    }
    const quiz = await findQuizzesById(question.quiz.toString());
    if (!quiz || quiz.createdBy.toString() !== req.currentUser.userId) {
      return ResponseHelper.error(res, AuthMessage.FORBIDDEN, undefined, StatusCodes.FORBIDDEN);
    }
    next();
  } catch (error) {
    next(error);
  }
};

// Allow admin OR the quiz's creator (teacher)
export const requireAdminOrQuizOwner = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.currentUser) {
    return ResponseHelper.error(res, AuthMessage.NOT_AUTHENTICATED, undefined, StatusCodes.UNAUTHORIZED);
  }
  if (req.currentUser.role === 'admin') return next();
  if (req.currentUser.role === 'teacher') {
    try {
      const quiz = await findQuizzesById(req.params.id as any);
      if (!quiz) {
        return ResponseHelper.error(res, 'Không tìm thấy quiz', undefined, StatusCodes.NOT_FOUND);
      }
      if (quiz.createdBy.toString() === req.currentUser.userId) return next();
    } catch (error) {
      return next(error);
    }
  }
  return ResponseHelper.error(res, AuthMessage.FORBIDDEN, undefined, StatusCodes.FORBIDDEN);
};

// Allow admin OR teacher to create
export const requireAdminOrTeacher = (req: Request, res: Response, next: NextFunction) => {
  if (!req.currentUser) {
    return ResponseHelper.error(res, AuthMessage.NOT_AUTHENTICATED, undefined, StatusCodes.UNAUTHORIZED);
  }
  if (req.currentUser.role === 'admin' || req.currentUser.role === 'teacher') return next();
  return ResponseHelper.error(res, AuthMessage.FORBIDDEN, undefined, StatusCodes.FORBIDDEN);
};
