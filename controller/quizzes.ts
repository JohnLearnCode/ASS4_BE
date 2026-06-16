import { NextFunction, Request, Response } from 'express';
import { ResponseHelper } from '../utils/response';
import { QuizMessage } from '../types/quizzes/enums';
import { StatusCodes } from 'http-status-codes';
import * as quizzesService from '../service/quizzes';

export const createQuizzes = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.currentUser?.userId;
    if (!userId) {
      return ResponseHelper.error(res, 'Vui lòng đăng nhập', undefined, StatusCodes.UNAUTHORIZED);
    }
    const quiz = await quizzesService.createQuizzes(req.body, userId);
    return ResponseHelper.success(res, QuizMessage.SUCCESS_CREATE, quiz, StatusCodes.CREATED);
  } catch (error) {
    next(error);
  }
};

export const getAllQuizzes = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const quizzes = await quizzesService.getAllQuizzes();
    return ResponseHelper.success(res, QuizMessage.SUCCESS_GET_ALL, quizzes, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};

export const getMyQuizzes = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.currentUser?.userId;
    if (!userId) return ResponseHelper.error(res, 'Vui lòng đăng nhập', undefined, StatusCodes.UNAUTHORIZED);
    const quizzes = await quizzesService.getMyQuizzes(userId);
    return ResponseHelper.success(res, QuizMessage.SUCCESS_GET_ALL, quizzes, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};


export const getQuizById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const quiz = await quizzesService.getQuizById(req.params.id as string);
    if (req.currentUser?.role !== 'admin') {
      const sanitized = {
        ...quiz.toObject ? quiz.toObject() : quiz,
        question: (quiz.question || []).map((q: any) => {
          const { correctAnswerIndex, ...rest } = q.toObject ? q.toObject() : q;
          return rest;
        }),
      };
      return ResponseHelper.success(res, QuizMessage.SUCCESS_GET, sanitized, StatusCodes.OK);
    }
    return ResponseHelper.success(res, QuizMessage.SUCCESS_GET, quiz, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};

export const updateQuizzes = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const quiz = await quizzesService.updateQuizzes(req.params.id as string, req.body);
    return ResponseHelper.success(res, QuizMessage.SUCCESS_UPDATE, quiz, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};

export const deleteQuizzes = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const quiz = await quizzesService.deleteQuizzes(req.params.id as string);
    return ResponseHelper.success(res, QuizMessage.SUCCESS_DELETE, quiz, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};

export const addMultipleQuestionsToQuiz = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const quizId = req.params.id as string;
    const questions = req.body.questions;
    const quiz = await quizzesService.addMultipleQuestionsToQuiz(quizId, questions);
    return ResponseHelper.success(res, QuizMessage.SUCCESS_ADD_QUESTIONS, quiz, StatusCodes.CREATED);
  } catch (error) {
    next(error);
  }
};


export const renderQuizList = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const quizzes = await quizzesService.getAllQuizzes();
    res.render('quiz/list', { quizzes, title: 'Danh sách Quiz' });
  } catch (error) {
    next(error);
  }
};

export const renderCreateQuiz = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.render('quiz/create', { title: 'Tạo Quiz mới' });
  } catch (error) {
    next(error);
  }
};

export const renderDetailQuiz = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const quiz = await quizzesService.getQuizDetail(req.params.id as string);
    res.render('quiz/details', { quiz, title: 'Chi tiết Quiz' });
  } catch (error) {
    next(error);
  }
};

export const renderUpdateQuiz = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const quiz = await quizzesService.getQuizById(req.params.id as string);
    res.render('quiz/edit', { quiz, title: 'Cập nhật Quiz' });
  } catch (error) {
    next(error);
  }
};
