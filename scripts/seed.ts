import dotenv from 'dotenv';
dotenv.config();

import { connectDB, closeDB } from '../config/mongoose.js';
import { UserModel } from '../models/user.js';
import { QuizModel } from '../models/quizzes.js';
import { QuestionModel } from '../models/questions.js';
import { ResultModel } from '../models/results.js';
import bcrypt from 'bcrypt';

const TOTAL_USERS = 5;
const TOTAL_QUIZZES = 10;
const QUESTIONS_PER_QUIZ = 5;

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomAnswer(correctIdx: number): { selectedIndex: number; isCorrect: boolean } {
  const isCorrect = Math.random() < 0.55;
  if (isCorrect) return { selectedIndex: correctIdx, isCorrect: true };
  let wrongIdx;
  do { wrongIdx = randomInt(0, 3); } while (wrongIdx === correctIdx);
  return { selectedIndex: wrongIdx, isCorrect: false };
}

async function seed() {
  const startTime = Date.now();

  try {
    await connectDB();

    console.log('\n🧹 Đang xoá dữ liệu cũ...');
    await UserModel.deleteMany({});
    await QuizModel.deleteMany({});
    await QuestionModel.deleteMany({});
    await ResultModel.deleteMany({});
    console.log('✅ Đã xoá dữ liệu cũ');

    // ── 1. Users ──────────────────────────────────────────────
    console.log(`\n👤 Đang tạo ${TOTAL_USERS} users...`);
    const hashedPassword = await bcrypt.hash('123456', 10);

    const usersData = [
      { email: 'admin@gmail.com', name: 'Admin', password: hashedPassword, role: 'admin' },
      { email: 'alice@gmail.com',  name: 'Alice',  password: hashedPassword, role: 'user' },
      { email: 'bob@gmail.com',    name: 'Bob',    password: hashedPassword, role: 'user' },
      { email: 'charlie@gmail.com', name: 'Charlie', password: hashedPassword, role: 'user' },
      { email: 'diana@gmail.com',  name: 'Diana',  password: hashedPassword, role: 'user' },
    ];
    const allUsers = await UserModel.insertMany(usersData);
    const regularUsers = allUsers.filter((u: any) => u.role === 'user');
    console.log(`  ✅ ${allUsers.length} users (1 admin, ${regularUsers.length} user)`);

    // ── 2. Quizzes ────────────────────────────────────────────
    console.log(`\n📝 Đang tạo ${TOTAL_QUIZZES} quizzes...`);

    const topics = [
      'JavaScript', 'Python', 'Java', 'C++', 'C#',
      'React', 'Node.js', 'TypeScript', 'SQL', 'NoSQL',
    ];

    const quizzesData: any[] = [];
    for (let i = 0; i < TOTAL_QUIZZES; i++) {
      quizzesData.push({
        title: `Kiến thức ${topics[i]}`,
        description: `Quiz kiểm tra kiến thức ${topics[i]} cơ bản đến nâng cao`,
        question: [],
        createdBy: allUsers[0]._id,
      });
    }
    const allQuizzes = await QuizModel.insertMany(quizzesData);
    console.log(`  ✅ ${allQuizzes.length} quizzes`);

    // ── 3. Questions ──────────────────────────────────────────
    const totalQuestions = TOTAL_QUIZZES * QUESTIONS_PER_QUIZ;
    console.log(`\n❓ Đang tạo ${totalQuestions} questions (5 câu mỗi quiz)...`);

    const templates = [
      { opts: ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'], correct: 0, exp: 'Giải thích câu hỏi lý thuyết.' },
      { opts: ['Phương án 1', 'Phương án 2', 'Phương án 3', 'Phương án 4'], correct: 1, exp: 'Hướng dẫn bài tập thực hành.' },
      { opts: ['Lựa chọn X', 'Lựa chọn Y', 'Lựa chọn Z', 'Lựa chọn W'], correct: 2, exp: 'Giải thích kiến thức nâng cao.' },
      { opts: ['Option A', 'Option B', 'Option C', 'Option D'], correct: 3, exp: 'Explanation for advanced topic.' },
      { opts: ['Chọn 1', 'Chọn 2', 'Chọn 3', 'Chọn 4'], correct: 0, exp: 'Giải thích chi tiết đáp án.' },
    ];

    const allQuestions: any[] = [];
    let qCounter = 0;

    for (let qi = 0; qi < allQuizzes.length; qi++) {
      const batchQuestions: any[] = [];
      for (let qj = 0; qj < QUESTIONS_PER_QUIZ; qj++) {
        qCounter++;
        const tpl = templates[qj % templates.length];
        batchQuestions.push({
          questionText: `Câu ${qCounter}: ${topics[qi]} — ${['Khái niệm', 'Cú pháp', 'Ứng dụng', 'Debug', 'Tối ưu'][qj]}`,
          options: tpl.opts,
          correctAnswerIndex: tpl.correct,
          explanation: tpl.exp,
          quiz: allQuizzes[qi]._id,
        });
      }
      const created = await QuestionModel.insertMany(batchQuestions);
      await QuizModel.findByIdAndUpdate(allQuizzes[qi]._id, {
        question: created.map((q: any) => q._id),
      });
      allQuestions.push(...created);
    }
    console.log(`  ✅ ${allQuestions.length} questions`);

    // ── 4. Results ────────────────────────────────────────────
    const totalResults = regularUsers.length * allQuizzes.length;
    console.log(`\n📊 Đang tạo ${totalResults} kết quả (mỗi user làm đủ 10 quiz)...`);

    const allResults: any[] = [];
    for (const user of regularUsers) {
      for (const quiz of allQuizzes) {
        const qsForQuiz = allQuestions.filter(
          (q: any) => q.quiz.toString() === quiz._id.toString()
        );
        const correctIdx = qsForQuiz[0]?.correctAnswerIndex ?? 0;
        const answers = qsForQuiz.map((q: any) => {
          const r = randomAnswer(q.correctAnswerIndex);
          return { questionId: q._id.toString(), selectedIndex: r.selectedIndex, isCorrect: r.isCorrect };
        });
        const correctCount = answers.filter((a: any) => a.isCorrect).length;
        allResults.push({
          userId: user._id,
          quizId: quiz._id,
          answers,
          score: Math.round((correctCount / qsForQuiz.length) * 100),
        });
      }
    }
    await ResultModel.insertMany(allResults);

    const totalElapsed = Math.round((Date.now() - startTime) / 1000);

    // ── Summary ───────────────────────────────────────────────
    console.log('\n' + '='.repeat(55));
    console.log('🎉 SEED DATA HOÀN TẤT!');
    console.log('='.repeat(55));
    console.log(`\n📊 Tổng kết:`);
    console.log(`  👤 Users:     ${allUsers.length} (1 admin, ${regularUsers.length} user)`);
    console.log(`  📝 Quizzes:   ${allQuizzes.length}`);
    console.log(`  ❓ Questions: ${allQuestions.length} (${QUESTIONS_PER_QUIZ}/quiz)`);
    console.log(`  📊 Results:   ${allResults.length} (mỗi user làm ${allQuizzes.length} quiz)`);
    console.log(`\n⏱  Thời gian:  ${totalElapsed}s`);
    console.log(`\n🔑 Mật khẩu mặc định: 123456`);
    console.log(`\n📧 Tài khoản:`);
    for (const u of allUsers) {
      console.log(`  • ${u.role === 'admin' ? 'Admin' : 'User'}: ${u.email} / 123456`);
    }
    console.log('');

    await closeDB();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Lỗi khi seed data:', error);
    await closeDB();
    process.exit(1);
  }
}

seed();
