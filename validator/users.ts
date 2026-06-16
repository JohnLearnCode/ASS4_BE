import Joi from 'joi';

export const createUserSchema = Joi.object({
  email: Joi.string().email().required().trim().max(255).messages({
    'string.email': 'Email không hợp lệ',
    'any.required': 'Email là bắt buộc',
  }),
  name: Joi.string().required().trim().min(1).max(100).messages({
    'any.required': 'Tên là bắt buộc',
  }),
  password: Joi.string().required().min(6).max(128).messages({
    'string.min': 'Password phải có ít nhất 6 ký tự',
    'any.required': 'Password là bắt buộc',
  }),
  role: Joi.string().valid('user', 'admin').optional().default('user'),
});

export const updateUserSchema = Joi.object({
  email: Joi.string().email().trim().max(255).optional(),
  name: Joi.string().trim().min(1).max(100).optional(),
  password: Joi.string().min(6).max(128).optional().allow(''),
  role: Joi.string().valid('user', 'admin').optional(),
}).min(1).messages({
  'object.min': 'Phải có ít nhất một trường để cập nhật',
});
