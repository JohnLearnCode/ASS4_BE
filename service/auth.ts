import { AuthMessage } from '../types/auth/enums';
import * as userModel from '../models/user';
import { signToken, signRefreshToken, reGenerateAccessToken, getTokenExpiryMs } from '../utils/jwt';

const buildTokens = (userData: { id: string; email: string; name: string; role: string }) => {
  const payload = { userId: userData.id, email: userData.email, role: userData.role };
  const accessToken = signToken(payload);
  const refreshToken = signRefreshToken(payload);
  const expiresIn = getTokenExpiryMs();
  return { accessToken, refreshToken, expiresIn, user: userData };
};

export const register = async (data: { email: string; name: string; password: string; role?: string }) => {
  const existingUser = await userModel.findUserByEmail(data.email);
  if (existingUser) {
    throw new Error(AuthMessage.EMAIL_EXISTS);
  }

  const user = await userModel.createUser(data);
  if (!user) {
    throw new Error(AuthMessage.REGISTER_FAIL);
  }

  const userData = { id: user._id.toString(), email: user.email, name: user.name, role: user.role };
  return buildTokens(userData);
};

export const login = async (data: { email: string; password: string }) => {
  const user = await userModel.findUserByEmail(data.email);
  if (!user) {
    throw new Error(AuthMessage.INVALID_CREDENTIALS);
  }

  const isMatch = await user.comparePassword(data.password);
  if (!isMatch) {
    throw new Error(AuthMessage.INVALID_CREDENTIALS);
  }

  const userData = { id: user._id.toString(), email: user.email, name: user.name, role: user.role };
  return buildTokens(userData);
};

export const getCurrentUser = async (userId: string) => {
  const user = await userModel.findUserById(userId);
  if (!user) {
    throw new Error(AuthMessage.USER_NOT_FOUND);
  }
  return { id: user._id.toString(), email: user.email, name: user.name, role: user.role };
};

export { reGenerateAccessToken };
