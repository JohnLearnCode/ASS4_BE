import { NextFunction, Request, Response } from 'express';
import { ResponseHelper } from '../utils/response';
import { AuthMessage } from '../types/auth/enums';
import * as authService from '../service/auth';
import * as jwtUtils from '../utils/jwt';
import { StatusCodes } from 'http-status-codes';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.register(req.body);
    return ResponseHelper.success(res, AuthMessage.REGISTER_SUCCESS, result, StatusCodes.CREATED);
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.login(req.body);
    return ResponseHelper.success(res, AuthMessage.LOGIN_SUCCESS, result, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};

export const logout = async (_req: Request, res: Response, _next: NextFunction) => {
  return ResponseHelper.success(res, AuthMessage.LOGOUT_SUCCESS, undefined, StatusCodes.OK);
};

export const me = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.split(' ')[1];
        const decoded = jwtUtils.verifyToken(token);
        const user = await authService.getCurrentUser(decoded.userId);
        return ResponseHelper.success(res, AuthMessage.LOGIN_SUCCESS, user, StatusCodes.OK);
      } catch {
        return ResponseHelper.error(res, AuthMessage.NOT_AUTHENTICATED, undefined, StatusCodes.UNAUTHORIZED);
      }
    }
    return ResponseHelper.error(res, AuthMessage.NOT_AUTHENTICATED, undefined, StatusCodes.UNAUTHORIZED);
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req: Request, res: Response, _next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return ResponseHelper.error(res, 'Thiếu refresh token', undefined, StatusCodes.BAD_REQUEST);
    }
    const result = authService.reGenerateAccessToken(refreshToken);
    return ResponseHelper.success(res, AuthMessage.LOGIN_SUCCESS, result, StatusCodes.OK);
  } catch (error) {
    return ResponseHelper.error(res, AuthMessage.NOT_AUTHENTICATED, undefined, StatusCodes.UNAUTHORIZED);
  }
};
