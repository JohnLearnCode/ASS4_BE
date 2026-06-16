import { CreateQuestionRequest } from '../types/questions/request';
import { QuestionMessage } from '../types/questions/enums';
import * as questionsModel from '../models/questions';
import * as quizzesModel from '../models/quizzes';

export const createQuestions = async (quizId: string, data: CreateQuestionRequest) => {
  const isQuizzesIdExist = await quizzesModel.findQuizzesById(quizId);
  if (!isQuizzesIdExist) {
    throw new Error("Quiz is not exist");
  }
  const question = await questionsModel.createQuestion(data, quizId);
  if (!question) {
    throw new Error(QuestionMessage.FAIL_CREATE);
  }

  const updateQuiz = await quizzesModel.addQuestionId(quizId, question._id.toString());
  if (!updateQuiz) {
    throw new Error(QuestionMessage.FAIL_CREATE);
  }

  return question;
};

export const getQuestionById = async (id: string) => {
  const question = await questionsModel.getQuestionById(id);
  if (!question) {
    throw new Error(QuestionMessage.FAIL_GET);
  }
  return question;
};

export const getAllQuestion = async () => {
  const questions = await questionsModel.findAllQuestion();
  if (!questions) {
    throw new Error(QuestionMessage.FAIL_GET);
  }
  return questions;
};

export const updateQuestion = async (id: string, data: Partial<CreateQuestionRequest>) => {
  const question = await questionsModel.updateQuestion(id, data);
  if (!question) {
    throw new Error(QuestionMessage.FAIL_UPDATE);
  }
  return question;
};

export const deleteQuestion = async (id: string) => {
  const question = await questionsModel.deleteQuestion(id);
  if (!question) {
    throw new Error(QuestionMessage.FAIL_DELETE);
  }
  return question;
};
