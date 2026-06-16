import Joi from 'joi';

export const submitResultSchema = Joi.object({
  quizId: Joi.string().required().pattern(/^[0-9a-fA-F]{24}$/).messages({
    'string.pattern.base': 'QuizId không hợp lệ',
    'any.required': 'QuizId là bắt buộc',
  }),
  answers: Joi.array()
    .items(
      Joi.object({
        questionId: Joi.string().required().pattern(/^[0-9a-fA-F]{24}$/).messages({
          'string.pattern.base': 'QuestionId không hợp lệ',
          'any.required': 'QuestionId là bắt buộc',
        }),
        selectedIndex: Joi.number().integer().min(0).required().messages({
          'number.base': 'SelectedIndex phải là số',
          'number.integer': 'SelectedIndex phải là số nguyên',
          'number.min': 'SelectedIndex phải lớn hơn hoặc bằng 0',
          'any.required': 'SelectedIndex là bắt buộc',
        }),
      })
    )
    .min(1)
    .required()
    .messages({
      'array.min': 'Phải có ít nhất 1 câu trả lời',
      'any.required': 'Answers là bắt buộc',
    }),
});

export const idParamSchema = Joi.object({
  id: Joi.string().required().pattern(/^[0-9a-fA-F]{24}$/).messages({
    'string.pattern.base': 'Id không hợp lệ',
    'any.required': 'Id là bắt buộc',
  }),
});
