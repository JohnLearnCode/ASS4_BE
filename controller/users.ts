import { NextFunction, Request, Response } from 'express';
import { ResponseHelper } from '../utils/response';
import { StatusCodes } from 'http-status-codes';
import * as usersService from '../service/users';

export const getAllUsers = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await usersService.getAllUsers();
    return ResponseHelper.success(res, 'Lấy danh sách user thành công', users, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await usersService.getUserById(req.params.id as string);
    return ResponseHelper.success(res, 'Lấy user thành công', user, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await usersService.createUser(req.body);
    return ResponseHelper.success(res, 'Tạo user thành công', user, StatusCodes.CREATED);
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await usersService.updateUser(req.params.id as string, req.body);
    return ResponseHelper.success(res, 'Cập nhật user thành công', user, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await usersService.deleteUser(req.params.id as string);
    return ResponseHelper.success(res, 'Xóa user thành công', user, StatusCodes.OK);
  } catch (error) {
    next(error);
  }
};
