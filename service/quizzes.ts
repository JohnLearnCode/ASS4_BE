import { CreateQuizzesRequest, UpdateQuizzesRequest } from '../types/quizzes/request';
import { QuizMessage } from '../types/quizzes/enums';
import * as quizzesModel from '../models/quizzes';
import * as questionsModel from '../models/questions';
import { CreateQuestionRequest } from '../types/questions/request';

export const createQuizzes = async (data: CreateQuizzesRequest, userId: string) => {
  const quiz = await quizzesModel.createQuiz(data, userId);
  if (!quiz) {
    throw new Error(QuizMessage.FAIL_CREATE);
  }
  return quiz;
};





export const getAllQuizzes = async () => {
  const quizzes = await quizzesModel.getAllQuizzes();
  return quizzes;
};

export const getMyQuizzes = async (userId: string) => {
  return await quizzesModel.getQuizzesByCreator(userId);
};






export const getQuizById = async (id: string) => {
  const quiz = await quizzesModel.getQuizWithPopulatedQuestions(id);
  if (!quiz) {
    throw new Error(QuizMessage.QUIZ_NOT_FOUND);
  }
  return quiz;
};








export const updateQuizzes = async (id: string, data: UpdateQuizzesRequest) => {
  const quiz = await quizzesModel.updateQuiz(id, data);
  if (!quiz) {
    throw new Error(QuizMessage.FAIL_UPDATE);
  }
  return quiz;
};





export const deleteQuizzes = async (id: string) => {
  await questionsModel.deleteQuestionsByQuizId(id);
  const quiz = await quizzesModel.deleteQuiz(id);
  if (!quiz) {
    throw new Error(QuizMessage.FAIL_DELETE);
  }
  return quiz;
};






export const addMultipleQuestionsToQuiz = async (quizId: string, questions: CreateQuestionRequest[]) => {
  const quiz = await quizzesModel.findQuizzesById(quizId);
  if (!quiz) {
    throw new Error(QuizMessage.QUIZ_NOT_FOUND);
  }
  const createdQuestions = await questionsModel.createMultipleQuestions(questions, quizId);
  if (!createdQuestions || createdQuestions.length === 0) {
    throw new Error(QuizMessage.FAIL_ADD_QUESTIONS);
  }

  const questionIds = createdQuestions.map(q => q._id.toString());

  const updatedQuiz = await quizzesModel.addMultipleQuestionIdsToQuiz(quizId, questionIds);
  if (!updatedQuiz) {
    throw new Error(QuizMessage.FAIL_ADD_QUESTIONS);
  }

  return await quizzesModel.getQuizWithPopulatedQuestions(quizId);
};








export const getQuizDetail = async (id: string) => {
  const quiz = await quizzesModel.getQuizWithPopulatedQuestions(id);
  if (!quiz) {
    throw new Error(QuizMessage.QUIZ_NOT_FOUND);
  }
  return quiz;
};
