import 'express';

declare module 'express' {
  interface Request {
    currentUser?: {
      userId: string;
      email: string;
      role: string;
    };
  }
}
