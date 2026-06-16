import dotenv from 'dotenv';
dotenv.config();

import express, { Express } from 'express';
import path from 'path';
import cors from 'cors';
import morgan from 'morgan';
import session from 'express-session';

// Import configurations
import { connectDB, closeDB } from './config/mongoose.js';

// Import routes
import quizzes from './router/quizzes.js';
import questions from './router/questions.js';
import auth from './router/auth.js';
import users from './router/users.js';
import results from './router/results.js';

// Import middleware
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { ResponseHelper } from './utils/response.js';

/**
 * Express Application - EVCare Backend
 */

const app: Express = express();
const PORT = process.env.PORT || 3000;


app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(session({
  secret: process.env.SESSION_SECRET || 'default-session-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 },
}));

app.use((req, res, next) => {
  const s = req.session as any;
  res.locals.user = s && s.userId ? {
    id: s.userId,
    email: s.email,
    name: s.name,
    role: s.role,
  } : null;
  next();
});

app.get('/health', (req, res) => {
  return ResponseHelper.success(res, 'Server is running', {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

app.get('/ping', (req, res) => {
  return ResponseHelper.success(res, 'pong');
});



// API Routes
app.use('/auth', auth);
app.use('/quizzes', quizzes);
app.use('/questions', questions);
app.use('/users', users);
app.use('/results', results);

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

/**
 * Start server với MongoDB connection
 */
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      const protocol = process.env.API_PROTOCOL || 'http';
      const host = process.env.API_HOST || 'localhost';
      const baseUrl = `${protocol}://${host}:${PORT}`;
      console.log(`\n🚀 Server đang chạy tại ${baseUrl}`);
    });
  } catch (error) {
    console.error('❌ Không thể khởi động server:', error);
    process.exit(1);
  }
};

startServer();

export default app;
