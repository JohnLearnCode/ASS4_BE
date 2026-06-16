import { ResultMessage } from '../types/results/enums';
import { SubmitResultRequest, IAnswer } from '../types/results/request';
import * as resultsModel from '../models/results';
import { getQuizWithPopulatedQuestions } from '../models/quizzes';

export const submitResult = async (data: SubmitResultRequest, userId: string) => {
  const quiz = await getQuizWithPopulatedQuestions(data.quizId);
  if (!quiz) {
    throw new Error(ResultMessage.QUIZ_NOT_FOUND);
  }

  const questions = quiz.question || [];
  const answers: IAnswer[] = data.answers.map((answer) => {
    const question: any = questions.find(
      (q: any) => q._id.toString() === answer.questionId
    );
    const isCorrect = question
      ? answer.selectedIndex === question.correctAnswerIndex
      : false;
    return {
      questionId: answer.questionId,
      selectedIndex: answer.selectedIndex,
      isCorrect,
    };
  });

  const correctCount = answers.filter((a) => a.isCorrect).length;
  const total = questions.length;
  const score = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  return await resultsModel.createResult({
    userId,
    quizId: data.quizId,
    answers,
    score,
  });
};

export const getResultById = async (id: string) => {
  const result = await resultsModel.getResultById(id);
  if (!result) {
    throw new Error(ResultMessage.RESULT_NOT_FOUND);
  }
  return result;
};

export const getMyResults = async (userId: string, page?: number, limit?: number) => {
  if (page && limit) {
    return await resultsModel.getResultsByUserPaginated(userId, page, limit);
  }
  return await resultsModel.getResultsByUser(userId);
};

export const getResultsByQuiz = async (quizId: string) => {
  return await resultsModel.getResultsByQuiz(quizId);
};

export const getAllResults = async () => {
  return await resultsModel.getAllResults();
};

export const getUserStats = async (userId: string) => {
  return await resultsModel.getUserStats(userId);
};

export const getLeaderboard = async (topN: number = 10) => {
  return await resultsModel.getLeaderboard(topN);
};
