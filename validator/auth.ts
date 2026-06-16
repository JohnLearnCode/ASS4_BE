import Joi from 'joi';

export const loginSchema = Joi.object({
  email: Joi.string().email().required().trim().max(255).messages({
    'string.email': 'Email không hợp lệ',
    'string.empty': 'Email không được để trống',
    'string.max': 'Email không được vượt quá 255 ký tự',
    'any.required': 'Email là bắt buộc',
  }),
  password: Joi.string().required().min(6).max(128).messages({
    'string.empty': 'Password không được để trống',
    'string.min': 'Password phải có ít nhất 6 ký tự',
    'string.max': 'Password không được vượt quá 128 ký tự',
    'any.required': 'Password là bắt buộc',
  }),
});

export const registerSchema = Joi.object({
  email: Joi.string().email().required().trim().max(255).messages({
    'string.email': 'Email không hợp lệ',
    'string.empty': 'Email không được để trống',
    'string.max': 'Email không được vượt quá 255 ký tự',
    'any.required': 'Email là bắt buộc',
  }),
  name: Joi.string().required().trim().min(1).max(100).messages({
    'string.empty': 'Tên không được để trống',
    'string.min': 'Tên phải có ít nhất 1 ký tự',
    'string.max': 'Tên không được vượt quá 100 ký tự',
    'any.required': 'Tên là bắt buộc',
  }),
  password: Joi.string().required().min(6).max(128).messages({
    'string.empty': 'Password không được để trống',
    'string.min': 'Password phải có ít nhất 6 ký tự',
    'string.max': 'Password không được vượt quá 128 ký tự',
    'any.required': 'Password là bắt buộc',
  }),
  role: Joi.string().valid('user', 'admin', 'teacher').optional().default('user'),
});
