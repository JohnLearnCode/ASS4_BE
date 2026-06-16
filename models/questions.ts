import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import { CreateQuestionRequest } from '../types/questions/request';

export interface IQuestionDocument extends Document {
  quiz: Types.ObjectId;
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  createdAt: Date;
  updatedAt: Date;
}

const questionSchema = new Schema<IQuestionDocument>(
  {
    quiz: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true },
    questionText: { type: String, required: true },
    options: { type: [String], required: true },
    correctAnswerIndex: { type: Number, required: true },
    explanation: { type: String, required: true },
  },
  { timestamps: true }
);

const QuestionModel: Model<IQuestionDocument> = mongoose.model<IQuestionDocument>('Question', questionSchema);

export const createQuestion = async (data: CreateQuestionRequest, quizId: string): Promise<IQuestionDocument | null> => {
  try {
    const newQuestion = new QuestionModel({
      quiz: new Types.ObjectId(quizId),
      questionText: data.questionText,
      options: data.options,
      correctAnswerIndex: data.correctAnswerIndex,
      explanation: data.explanation,
    });
    return await newQuestion.save();
  } catch (error) {
    console.error('Lỗi tạo question ở model:', error);
    return null;
  }
};

export const createMultipleQuestions = async (data: CreateQuestionRequest[], quizId: string): Promise<IQuestionDocument[] | null> => {
  try {
    const questions = data.map(q => ({
      quiz: new Types.ObjectId(quizId),
      questionText: q.questionText,
      options: q.options,
      correctAnswerIndex: q.correctAnswerIndex,
      explanation: q.explanation,
    }));
    return await QuestionModel.insertMany(questions);
  } catch (error) {
    console.error('Lỗi tạo nhiều questions ở model:', error);
    return null;
  }
};

export const getQuestionById = async (id: string): Promise<IQuestionDocument | null> => {
  try {
    return await QuestionModel.findById(id);
  } catch (error) {
    console.error('Lỗi lấy questionById ở model:', error);
    return null;
  }
};

export const findAllQuestion = async (): Promise<IQuestionDocument[]> => {
  try {
    return await QuestionModel.find();
  } catch (error) {
    console.error('Lỗi lấy tất cả questions ở model:', error);
    return [];
  }
};

export const updateQuestion = async (id: string, data: Partial<CreateQuestionRequest>): Promise<IQuestionDocument | null> => {
  try {
    return await QuestionModel.findByIdAndUpdate(id, data, { new: true });
  } catch (error) {
    console.error('Lỗi cập nhật question ở model:', error);
    return null;
  }
};

export const deleteQuestion = async (id: string): Promise<IQuestionDocument | null> => {
  try {
    return await QuestionModel.findByIdAndDelete(id);
  } catch (error) {
    console.error('Lỗi xóa question ở model:', error);
    return null;
  }
};

export const deleteQuestionsByQuizId = async (quizId: string): Promise<number> => {
  try {
    const result = await QuestionModel.deleteMany({ quiz: new Types.ObjectId(quizId) });
    return result.deletedCount || 0;
  } catch (error) {
    console.error('Lỗi xóa questions theo quizId ở model:', error);
    return 0;
  }
};

export { QuestionModel };
