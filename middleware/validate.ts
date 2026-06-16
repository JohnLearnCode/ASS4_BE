import { Request, Response, NextFunction } from 'express';
import { ObjectSchema } from 'joi';

export const validate = (schema: ObjectSchema, source: 'body' | 'params' | 'query' = 'body') => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req[source], { abortEarly: false });

    if (error) {
      const messages = error.details.map((detail) => detail.message);
      const err = new Error(messages.join(', '));
      return next(err);
    }

    next();
  };
};
