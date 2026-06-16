import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
  try {
    const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
    const MONGO_NAME = process.env.DB_NAME || 'SimpleQuiz';
    const uri = MONGO_URI.endsWith('/') ? `${MONGO_URI}${MONGO_NAME}` : `${MONGO_URI}/${MONGO_NAME}`;
    console.log(`Connecting to MongoDB: ${uri.replace(/\/\/([^@]+)@/, '//***@')}`);
    await mongoose.connect(uri);
    console.log(`✅ Connected to MongoDB: ${MONGO_NAME}`);
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

export const closeDB = async (): Promise<void> => {
  try {
    await mongoose.connection.close();
    console.log('🔌 MongoDB connection closed');
  } catch (error) {
    console.error('Error closing MongoDB connection:', error);
  }
};
