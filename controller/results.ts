import { NextFunction, Request, Response } from 'express';
import { ResponseHelper } from '../utils/response';
import { ResultMessage } from '../types/results/enums';
import { StatusCodes } from 'http-status-codes';
import * as resultsService from '../service/results';

export const submitResult = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.currentUser?.userId;
    if (!userId) {
      return ResponseHelper.error(res, 'Vui lòng đăng nhập', undefined, StatusCodes.UNAUTHORIZED);
    }
    const result = await resultsService.submitResult(req.body, userId);
    return ResponseHelper.success(res, ResultMessage.SUCCESS_SUBMIT, result, StatusCodes.CREATED);
  } catch (error) {
    next(error);
  }
};

export const getResultById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await resultsService.getResultById(req.params.id as string);
    return ResponseHelper.success(res, ResultMessage.SUCCESS_GET, result, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};

export const getMyResults = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.currentUser?.userId;
    if (!userId) {
      return ResponseHelper.error(res, 'Vui lòng đăng nhập', undefined, StatusCodes.UNAUTHORIZED);
    }
    const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;
    const results = await resultsService.getMyResults(userId, page, limit);
    return ResponseHelper.success(res, ResultMessage.SUCCESS_GET_ALL, results, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};

export const getResultsByQuiz = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const results = await resultsService.getResultsByQuiz(req.params.quizId as string);
    return ResponseHelper.success(res, ResultMessage.SUCCESS_GET_ALL, results, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};

export const getMyStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.currentUser?.userId;
    if (!userId) {
      return ResponseHelper.error(res, 'Vui lòng đăng nhập', undefined, StatusCodes.UNAUTHORIZED);
    }
    const stats = await resultsService.getUserStats(userId);
    return ResponseHelper.success(res, 'Lấy thống kê thành công', stats, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};

export const getLeaderboard = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const top = await resultsService.getLeaderboard(10);
    return ResponseHelper.success(res, 'Lấy bảng xếp hạng thành công', top, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};

export const getAllResults = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const results = await resultsService.getAllResults();
    return ResponseHelper.success(res, ResultMessage.SUCCESS_GET_ALL, results, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};
