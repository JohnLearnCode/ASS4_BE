import { AuthMessage } from '../types/auth/enums';
import * as userModel from '../models/user';

export const getAllUsers = async () => {
  const users = await userModel.getAllUsers();
  return users;
};

export const getUserById = async (id: string) => {
  const user = await userModel.findUserById(id);
  if (!user) throw new Error(AuthMessage.USER_NOT_FOUND);
  return { id: user._id.toString(), email: user.email, name: user.name, role: user.role };
};

export const createUser = async (data: { email: string; name: string; password: string; role?: string }) => {
  const existingUser = await userModel.findUserByEmail(data.email);
  if (existingUser) throw new Error(AuthMessage.EMAIL_EXISTS);

  const user = await userModel.createUser(data);
  if (!user) throw new Error(AuthMessage.REGISTER_FAIL);

  return { id: user._id.toString(), email: user.email, name: user.name, role: user.role };
};

export const updateUser = async (id: string, data: { email?: string; name?: string; password?: string; role?: string }) => {
  const user = await userModel.updateUser(id, data);
  if (!user) throw new Error(AuthMessage.USER_NOT_FOUND);
  return { id: user._id.toString(), email: user.email, name: user.name, role: user.role };
};

export const deleteUser = async (id: string) => {
  const user = await userModel.deleteUser(id);
  if (!user) throw new Error(AuthMessage.USER_NOT_FOUND);
  return { id: user._id.toString(), email: user.email, name: user.name, role: user.role };
};
