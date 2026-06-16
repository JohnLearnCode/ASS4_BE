import { Request, Response, NextFunction } from 'express';
import { ResponseHelper } from '../utils/response.js';
import { StatusCodes } from 'http-status-codes';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('Error:', err);

  if (res.headersSent) {
    return next(err);
  }

  const isDev = process.env.NODE_ENV !== 'production';
  const message = err.message || 'Có lỗi xảy ra';
  const detail = isDev ? (err.stack || message) : message;

  return ResponseHelper.error(
    res,
    message,
    detail,
    err.statusCode || StatusCodes.BAD_REQUEST
  );
};

export const notFoundHandler = (req: Request, res: Response) => {
  return ResponseHelper.error(
    res,
    `Route ${req.originalUrl} không được tìm thấy`,
    undefined,
    StatusCodes.NOT_FOUND
  );
};
