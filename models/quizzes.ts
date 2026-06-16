import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import { CreateQuizzesRequest, UpdateQuizzesRequest, Quiz } from '../types/quizzes/request';

export interface IQuizDocument extends Document {
  title: string;
  description: string;
  question: Types.ObjectId[];
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const quizSchema = new Schema<IQuizDocument>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    question: [{ type: Schema.Types.ObjectId, ref: 'Question' }],
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

const QuizModel: Model<IQuizDocument> = mongoose.model<IQuizDocument>('Quiz', quizSchema);

export { QuizModel };

export const createQuiz = async (data: CreateQuizzesRequest, userId: string): Promise<IQuizDocument | null> => {
  try {
    const newQuiz = new QuizModel({
      title: data.title,
      description: data.description,
      question: [],
      createdBy: new mongoose.Types.ObjectId(userId),
    });
    return await newQuiz.save();
  } catch (error) {
    console.error('Error creating quiz in Model:', error);
    return null;
  }
};

export const getAllQuizzes = async (): Promise<IQuizDocument[]> => {
  try {
    return await QuizModel.find().lean();
  } catch (error) {
    console.error('Error getting all quizzes in Model:', error);
    return [];
  }
};

export const getQuizzesByCreator = async (userId: string): Promise<IQuizDocument[]> => {
  try {
    return await QuizModel.find({ createdBy: new Types.ObjectId(userId) }).lean();
  } catch (error) {
    console.error('Error getting quizzes by creator in Model:', error);
    return [];
  }
};

export const getQuizById = async (id: string): Promise<IQuizDocument | null> => {
  try {
    return await QuizModel.findById(id);
  } catch (error) {
    console.error('Error getting quiz by ID in Model:', error);
    return null;
  }
};

export const updateQuiz = async (id: string, data: UpdateQuizzesRequest): Promise<IQuizDocument | null> => {
  try {
    return await QuizModel.findByIdAndUpdate(id, data, { new: true });
  } catch (error) {
    console.error('Error updating quiz in Model:', error);
    return null;
  }
};

export const deleteQuiz = async (id: string): Promise<IQuizDocument | null> => {
  try {
    return await QuizModel.findByIdAndDelete(id);
  } catch (error) {
    console.error('Error deleting quiz in Model:', error);
    return null;
  }
};

export const addQuestionToQuiz = async (quizId: string, questionId: string): Promise<IQuizDocument | null> => {
  try {
    return await QuizModel.findByIdAndUpdate(
      quizId,
      { $push: { question: questionId } },
      { new: true }
    );
  } catch (error) {
    console.error('Error adding question to quiz in Model:', error);
    return null;
  }
};

export const findQuizzesById = async (id: string): Promise<IQuizDocument | null> => {
  try {
    return await QuizModel.findById(id);
  } catch (error) {
    console.error('Error finding quiz by ID in Model:', error);
    return null;
  }
};

export const addQuestionId = async (idQuiz: string, idQues: string): Promise<IQuizDocument | null> => {
  try {
    return await QuizModel.findByIdAndUpdate(
      idQuiz,
      { $push: { question: idQues } },
      { new: true }
    );
  } catch (error) {
    console.error('Error adding question ID to quiz in Model:', error);
    return null;
  }
};

export const addMultipleQuestionIdsToQuiz = async (quizId: string, questionIds: string[]): Promise<IQuizDocument | null> => {
  try {
    return await QuizModel.findByIdAndUpdate(
      quizId,
      { $push: { question: { $each: questionIds } } },
      { new: true }
    );
  } catch (error) {
    console.error('Error adding multiple question ids to quiz in Model:', error);
    return null;
  }
};

export const getQuizWithPopulatedQuestions = async (quizId: string): Promise<any | null> => {
  try {
    return await QuizModel.findById(quizId).populate('question');
  } catch (error) {
    console.error('Error getting quiz with populated questions in Model:', error);
    return null;
  }
};
