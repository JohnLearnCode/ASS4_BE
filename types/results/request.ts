import { BaseEntity } from '../common/interface.js';

export interface AnswerInput {
  questionId: string;
  selectedIndex: number;
}

export interface SubmitResultRequest {
  quizId: string;
  answers: AnswerInput[];
}

export interface IAnswer {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
}

export interface Result extends BaseEntity {
  userId: string;
  quizId: string;
  answers: IAnswer[];
  score: number;
  createdAt: Date;
  updatedAt: Date;
}
