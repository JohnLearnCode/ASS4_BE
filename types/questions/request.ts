import { BaseEntity } from '../common/interface.js';

export interface Question extends BaseEntity {
  quiz: string;
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface CreateQuestionRequest {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface CreateMultipleQuestionsRequest {
  questions: CreateQuestionRequest[];
}

export interface UpdateQuestionRequest {
  questionText?: string;
  options?: string[];
  correctAnswerIndex?: number;
  explanation?: string;
}
