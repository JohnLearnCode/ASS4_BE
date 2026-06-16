import { NextFunction, Request, Response } from 'express';
import { ResponseHelper } from '../utils/response';
import { QuestionMessage } from '../types/questions/enums';
import { StatusCodes } from 'http-status-codes';
import * as questionsService from '../service/questions';
import * as quizzesService from '../service/quizzes';

export const createQuestions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const quizId = req.params.id as string;
    const questionBody = req.body;
    const question = await questionsService.createQuestions(quizId, questionBody);
    return ResponseHelper.success(res, QuestionMessage.SUCCESS_CREATE, question, StatusCodes.CREATED);
  } catch (error) {
    next(error);
  }
};

export const getQuestionById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const question = await questionsService.getQuestionById(req.params.id as string);
    return ResponseHelper.success(res, QuestionMessage.SUCCESS_GET, question, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};

export const getAllQuestion = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const questions = await questionsService.getAllQuestion();
    return ResponseHelper.success(res, QuestionMessage.SUCCESS_GET_ALL, questions, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};

export const updateQuestion = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const question = await questionsService.updateQuestion(req.params.id as string, req.body);
    return ResponseHelper.success(res, QuestionMessage.SUCCESS_UPDATE, question, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};

export const renderQuestionDetail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const question = await questionsService.getQuestionById(req.params.id as string);
    res.render('questions/details', { question, title: 'Chi tiết câu hỏi' });
  } catch (error) {
    next(error);
  }
};

export const renderUpdateQuestion = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const question = await questionsService.getQuestionById(req.params.id as string);
    res.render('questions/edit', { question, title: 'Cập nhật câu hỏi' });
  } catch (error) {
    next(error);
  }
};

export const renderCreateQuestion = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const quiz = await quizzesService.getQuizById(req.params.id as string);
    res.render('questions/create', { quiz, title: 'Tạo câu hỏi' });
  } catch (error) {
    next(error);
  }
};

export const renderQuestionList = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const questions = await questionsService.getAllQuestion();
    res.render('questions/list', { questions, title: 'Danh sách câu hỏi' });
  } catch (error) {
    next(error);
  }
};

export const deleteQuestion = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const question = await questionsService.deleteQuestion(req.params.id as string);
    return ResponseHelper.success(res, QuestionMessage.SUCCESS_DELETE, question, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};
