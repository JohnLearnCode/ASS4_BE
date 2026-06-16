import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import { IAnswer } from '../types/results/request';

export interface IResultDocument extends Document {
  userId: Types.ObjectId;
  quizId: Types.ObjectId;
  answers: IAnswer[];
  score: number;
  createdAt: Date;
  updatedAt: Date;
}

const answerSchema = new Schema<IAnswer>(
  {
    questionId: { type: String, required: true },
    selectedIndex: { type: Number, required: true },
    isCorrect: { type: Boolean, required: true },
  },
  { _id: false }
);

const resultSchema = new Schema<IResultDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    quizId: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true },
    answers: { type: [answerSchema], required: true },
    score: { type: Number, required: true },
  },
  { timestamps: true }
);

const ResultModel: Model<IResultDocument> = mongoose.model<IResultDocument>('Result', resultSchema);

export const createResult = async (data: {
  userId: string;
  quizId: string;
  answers: IAnswer[];
  score: number;
}): Promise<IResultDocument> => {
  const result = new ResultModel({
    userId: new Types.ObjectId(data.userId),
    quizId: new Types.ObjectId(data.quizId),
    answers: data.answers,
    score: data.score,
  });
  return await result.save();
};

export const getResultById = async (id: string): Promise<IResultDocument | null> => {
  try {
    return await ResultModel.findById(id)
      .populate({ path: 'quizId', populate: { path: 'question' } })
      .populate('userId', '-password');
  } catch (error) {
    console.error('Error getting result by ID in Model:', error);
    return null;
  }
};

export const getResultsByUser = async (userId: string): Promise<IResultDocument[]> => {
  try {
    return await ResultModel.find({ userId: new Types.ObjectId(userId) })
      .populate('quizId', 'title description')
      .sort({ createdAt: -1 });
  } catch (error) {
    console.error('Error getting results by user in Model:', error);
    return [];
  }
};

export const getResultsByUserPaginated = async (
  userId: string,
  page: number = 1,
  limit: number = 10
): Promise<{ results: IResultDocument[]; total: number; page: number; totalPages: number }> => {
  try {
    const query = { userId: new Types.ObjectId(userId) };
    const total = await ResultModel.countDocuments(query);
    const results = await ResultModel.find(query)
      .populate('quizId', 'title description')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    return {
      results,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  } catch (error) {
    console.error('Error getting paginated results by user in Model:', error);
    return { results: [], total: 0, page, totalPages: 1 };
  }
};

export const getResultsByQuiz = async (quizId: string): Promise<IResultDocument[]> => {
  try {
    return await ResultModel.find({ quizId: new Types.ObjectId(quizId) })
      .populate('userId', 'name email')
      .sort({ score: -1 });
  } catch (error) {
    console.error('Error getting results by quiz in Model:', error);
    return [];
  }
};

export const getAllResults = async (): Promise<IResultDocument[]> => {
  try {
    return await ResultModel.find()
      .populate('quizId', 'title')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
  } catch (error) {
    console.error('Error getting all results in Model:', error);
    return [];
  }
};

export const getUserStats = async (userId: string): Promise<{ totalQuizzesDone: number; averageScore: number }> => {
  try {
    const stats = await ResultModel.aggregate([
      { $match: { userId: new Types.ObjectId(userId) } },
      {
        $group: {
          _id: null,
          totalQuizzesDone: { $sum: 1 },
          averageScore: { $avg: '$score' },
        },
      },
    ]);
    if (stats.length === 0) {
      return { totalQuizzesDone: 0, averageScore: 0 };
    }
    return {
      totalQuizzesDone: stats[0].totalQuizzesDone,
      averageScore: Math.round(stats[0].averageScore),
    };
  } catch (error) {
    console.error('Error getting user stats in Model:', error);
    return { totalQuizzesDone: 0, averageScore: 0 };
  }
};

export const getLeaderboard = async (topN: number = 10): Promise<{ userId: string; name: string; averageScore: number; totalQuizzes: number }[]> => {
  try {
    const leaderboard = await ResultModel.aggregate([
      {
        $group: {
          _id: '$userId',
          averageScore: { $avg: '$score' },
          totalQuizzes: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      { $match: { 'user.role': 'user' } },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          name: '$user.name',
          averageScore: { $round: ['$averageScore', 0] },
          totalQuizzes: 1,
        },
      },
      { $sort: { averageScore: -1 } },
      { $limit: topN },
    ]);
    return leaderboard;
  } catch (error) {
    console.error('Error getting leaderboard in Model:', error);
    return [];
  }
};

export { ResultModel };
