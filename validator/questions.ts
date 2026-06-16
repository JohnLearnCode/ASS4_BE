import Joi from 'joi';

export const createQuestionSchema = Joi.object({
  questionText: Joi.string().required().trim().min(1).max(500).messages({
    'string.empty': 'QuestionText không được để trống',
    'string.min': 'QuestionText phải có ít nhất 1 ký tự',
    'string.max': 'QuestionText không được vượt quá 500 ký tự',
    'any.required': 'QuestionText là bắt buộc',
  }),
  options: Joi.array().items(Joi.string().trim()).min(2).required().messages({
    'array.min': 'Phải có ít nhất 2 options',
    'any.required': 'Options là bắt buộc',
  }),
  correctAnswerIndex: Joi.number().integer().min(0).required().messages({
    'number.base': 'CorrectAnswerIndex phải là số',
    'number.integer': 'CorrectAnswerIndex phải là số nguyên',
    'number.min': 'CorrectAnswerIndex phải lớn hơn hoặc bằng 0',
  }),
  explanation: Joi.string().required().trim().min(1).max(1000).messages({
    'string.empty': 'Explanation không được để trống',
    'string.max': 'Explanation không được vượt quá 1000 ký tự',
    'any.required': 'Explanation là bắt buộc',
  }),
});

export const updateQuestionSchema = Joi.object({
  questionText: Joi.string().trim().min(1).max(500).optional().messages({
    'string.min': 'QuestionText phải có ít nhất 1 ký tự',
    'string.max': 'QuestionText không được vượt quá 500 ký tự',
  }),
  options: Joi.array().items(Joi.string().trim()).min(2).optional().messages({
    'array.min': 'Phải có ít nhất 2 options',
  }),
  correctAnswerIndex: Joi.number().integer().min(0).optional().messages({
    'number.base': 'CorrectAnswerIndex phải là số',
    'number.integer': 'CorrectAnswerIndex phải là số nguyên',
    'number.min': 'CorrectAnswerIndex phải lớn hơn hoặc bằng 0',
  }),
  explanation: Joi.string().trim().min(1).max(1000).optional().messages({
    'string.max': 'Explanation không được vượt quá 1000 ký tự',
  }),
}).min(1).messages({
  'object.min': 'Phải có ít nhất một trường để cập nhật',
});

export const questionIdParamSchema = Joi.object({
  id: Joi.string().required().pattern(/^[0-9a-fA-F]{24}$/).messages({
    'string.pattern.base': 'Id không hợp lệ',
    'any.required': 'Id là bắt buộc',
  }),
});
