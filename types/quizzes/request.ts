import { BaseEntity } from '../common/interface.js';

export interface Quiz extends BaseEntity {
  title: string;
  description: string;
  question: string[];
  createdBy: string;
}

export interface CreateQuizzesRequest {
  title: string;
  description: string;
  question?: string[] | null;
}

export interface UpdateQuizzesRequest {
  title?: string;
  description?: string;
}
