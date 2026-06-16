import mongoose, { Schema, Document, Model } from 'mongoose';
import bcrypt from 'bcrypt';

export interface IUserDocument extends Document {
  email: string;
  name: string;
  password: string;
  role: string;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUserDocument>(
  {
    email: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, default: 'user', enum: ['user', 'admin', 'teacher'] },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

const UserModel: Model<IUserDocument> = mongoose.model<IUserDocument>('User', userSchema);

export const createUser = async (data: { email: string; name: string; password: string; role?: string }): Promise<IUserDocument | null> => {
  try {
    const user = new UserModel(data);
    return await user.save();
  } catch (error) {
    console.error('Lỗi tạo user:', error);
    return null;
  }
};

export const findUserByEmail = async (email: string): Promise<IUserDocument | null> => {
  try {
    return await UserModel.findOne({ email });
  } catch (error) {
    console.error('Lỗi tìm user:', error);
    return null;
  }
};

export const findUserById = async (id: string): Promise<IUserDocument | null> => {
  try {
    return await UserModel.findById(id);
  } catch (error) {
    console.error('Lỗi tìm user by id:', error);
    return null;
  }
};

export const getAllUsers = async (): Promise<IUserDocument[]> => {
  try {
    return await UserModel.find().select('-password');
  } catch (error) {
    console.error('Lỗi lấy danh sách user:', error);
    return [];
  }
};

export const updateUser = async (id: string, data: { email?: string; name?: string; password?: string; role?: string }): Promise<IUserDocument | null> => {
  try {
    const user = await UserModel.findById(id);
    if (!user) return null;
    if (data.email !== undefined) user.email = data.email;
    if (data.name !== undefined) user.name = data.name;
    if (data.password !== undefined && data.password.trim() !== '') user.password = data.password;
    if (data.role !== undefined) user.role = data.role;
    return await user.save();
  } catch (error) {
    console.error('Lỗi cập nhật user:', error);
    return null;
  }
};

export const deleteUser = async (id: string): Promise<IUserDocument | null> => {
  try {
    return await UserModel.findByIdAndDelete(id);
  } catch (error) {
    console.error('Lỗi xóa user:', error);
    return null;
  }
};

export { UserModel };
