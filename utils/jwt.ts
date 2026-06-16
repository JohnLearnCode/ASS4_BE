import jwt from 'jsonwebtoken';

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
}

const getSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  return secret;
};

const getRefreshSecret = (): string => {
  const secret = process.env.REFRESH_TOKEN_SECRET;
  if (!secret) {
    throw new Error('REFRESH_TOKEN_SECRET is not defined in environment variables');
  }
  return secret;
};

const getExpiresIn = (): string => {
  return process.env.JWT_EXPIRES_IN || '15m';
};

const getRefreshExpiresIn = (): string => {
  return process.env.REFRESH_TOKEN_EXPIRES_IN || '7d';
};

export const signToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, getSecret(), { expiresIn: getExpiresIn() as any });
};

export const signRefreshToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, getRefreshSecret(), { expiresIn: getRefreshExpiresIn() as any });
};

export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, getSecret()) as JwtPayload;
};

export const verifyRefreshToken = (token: string): JwtPayload => {
  return jwt.verify(token, getRefreshSecret()) as JwtPayload;
};

export const reGenerateAccessToken = (refreshToken: string): { accessToken: string; expiresIn: number } => {
  const decoded = verifyRefreshToken(refreshToken);
  const accessToken = signToken({ userId: decoded.userId, email: decoded.email, role: decoded.role });
  return { accessToken, expiresIn: getTokenExpiryMs() };
};

export const getTokenExpiryMs = (): number => {
  return parseExpiry(getExpiresIn());
};

const parseExpiry = (expiresIn: string): number => {
  const match = expiresIn.match(/^(\d+)([hdms])$/);
  if (!match) return 15 * 60 * 1000;

  const value = parseInt(match[1], 10);
  const unit = match[2];

  switch (unit) {
    case 'h': return value * 60 * 60 * 1000;
    case 'd': return value * 24 * 60 * 60 * 1000;
    case 'm': return value * 60 * 1000;
    case 's': return value * 1000;
    default: return 15 * 60 * 1000;
  }
};
