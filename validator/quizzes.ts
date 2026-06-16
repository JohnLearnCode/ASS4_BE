import Joi from 'joi';

export const createQuizzesSchema = Joi.object({
  title: Joi.string().required().trim().min(1).max(200).messages({
    'string.empty': 'Title không được để trống',
    'string.min': 'Title phải có ít nhất 1 ký tự',
    'string.max': 'Title không được vượt quá 200 ký tự',
    'any.required': 'Title là bắt buộc',
  }),
  description: Joi.string().required().trim().min(1).max(1000).messages({
    'string.empty': 'Description không được để trống',
    'string.min': 'Description phải có ít nhất 1 ký tự',
    'string.max': 'Description không được vượt quá 1000 ký tự',
    'any.required': 'Description là bắt buộc',
  }),
  question: Joi.alternatives().try(
    Joi.array().items(Joi.string().pattern(/^[0-9a-fA-F]{24}$/)).default([]),
    Joi.valid(null)
  ).optional().messages({
    'string.pattern.base': 'Question id không hợp lệ',
  }),
});

export const updateQuizzesSchema = Joi.object({
  title: Joi.string().optional().trim().min(1).max(200).messages({
    'string.empty': 'Title không được để trống',
    'string.min': 'Title phải có ít nhất 1 ký tự',
    'string.max': 'Title không được vượt quá 200 ký tự',
  }),
  description: Joi.string().optional().trim().min(1).max(1000).messages({
    'string.empty': 'Description không được để trống',
    'string.min': 'Description phải có ít nhất 1 ký tự',
    'string.max': 'Description không được vượt quá 1000 ký tự',
  }),
}).min(1).messages({
  'object.min': 'Phải có ít nhất một trường để cập nhật',
});

export const idParamSchema = Joi.object({
  id: Joi.string().required().pattern(/^[0-9a-fA-F]{24}$/).messages({
    'string.pattern.base': 'Id không hợp lệ',
    'any.required': 'Id là bắt buộc',
  }),
});

export const createMultipleQuestionsSchema = Joi.object({
  questions: Joi.array().items(
    Joi.object({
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
    })
  ).min(1).required().messages({
    'array.min': 'Phải có ít nhất 1 câu hỏi',
    'any.required': 'Questions là bắt buộc',
  }),
});
