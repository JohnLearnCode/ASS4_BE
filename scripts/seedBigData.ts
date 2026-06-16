import dotenv from 'dotenv';
dotenv.config();

import { connectDB, closeDB } from '../config/mongoose.js';
import { UserModel } from '../models/user.js';
import { QuizModel } from '../models/quizzes.js';
import { QuestionModel } from '../models/questions.js';
import { ResultModel } from '../models/results.js';
import bcrypt from 'bcrypt';

const BATCH_SIZE = 1000;
const TOTAL_USERS = 10000;
const TOTAL_QUIZZES = 1000;
const QUESTIONS_PER_QUIZ = 3;
const RESULTS_BATCH = 5000;

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandomCorrectness(): { selectedIndex: number; isCorrect: boolean } {
  const maxIdx = 3;
  const isCorrect = Math.random() < 0.55;
  if (isCorrect) {
    return { selectedIndex: 0, isCorrect: true };
  }
  return { selectedIndex: randomInt(1, maxIdx), isCorrect: false };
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

    const userBatches: any[][] = [];
    for (let i = 0; i < TOTAL_USERS; i += BATCH_SIZE) {
      const batch: any[] = [];
      for (let j = 0; j < BATCH_SIZE && i + j < TOTAL_USERS; j++) {
        const idx = i + j;
        let role = 'user';
        let name = `User ${idx + 1}`;
        let email = `user${idx + 1}@gmail.com`;

        if (idx === 0) {
          role = 'admin';
          name = 'Admin';
          email = 'admin@gmail.com';
        } else if (idx === 1) {
          role = 'teacher';
          name = 'Teacher';
          email = 'teacher@gmail.com';
        }

        batch.push({
          email,
          name,
          password: hashedPassword,
          role,
        });
      }
      userBatches.push(batch);
    }

    const allUsers: any[] = [];
    for (let i = 0; i < userBatches.length; i++) {
      const created = await UserModel.insertMany(userBatches[i]);
      allUsers.push(...created);
      const pct = Math.round(((i + 1) / userBatches.length) * 100);
      console.log(`  📦 Batch ${i + 1}/${userBatches.length} (${pct}%) — ${created.length} users`);
    }
    console.log(`  ✅ ${allUsers.length} users (1 admin, 1 teacher, ${TOTAL_USERS - 2} users)`);

    const regularUsers = allUsers.filter((u: any) => u.role === 'user');

    // ── 2. Quizzes ────────────────────────────────────────────
    console.log(`\n📝 Đang tạo ${TOTAL_QUIZZES} quizzes...`);

    const quizNames = [
      'JavaScript Cơ Bản', 'Python Cơ Bản', 'Java OOP', 'Cấu Trúc Dữ Liệu', 'Giải Thuật',
      'Toán Rời Rạc', 'Mạng Máy Tính', 'Hệ Điều Hành', 'Cơ Sở Dữ Liệu', 'Công Nghệ Phần Mềm',
      'React', 'Node.js', 'TypeScript', 'CSS Advanced', 'HTML5',
      'SQL', 'NoSQL', 'Docker', 'Kubernetes', 'AWS',
    ];

    const quizDescriptions = [
      'Kiểm tra kiến thức cơ bản và nâng cao',
      'Bài test tổng hợp nhiều chủ đề',
      'Đánh giá năng lực lập trình',
      'Ôn tập và thực hành',
      'Kiểm tra kiến thức chuyên sâu',
    ];

    const quizzesData: any[] = [];
    for (let i = 0; i < TOTAL_QUIZZES; i++) {
      const nameIdx = i % quizNames.length;
      const descIdx = i % quizDescriptions.length;
      quizzesData.push({
        title: `${quizNames[nameIdx]} #${i + 1}`,
        description: `${quizDescriptions[descIdx]} — Quiz số ${i + 1}`,
        question: [],
        createdBy: allUsers[0]._id,
      });
    }

    const allQuizzes = await QuizModel.insertMany(quizzesData);
    console.log(`  ✅ ${allQuizzes.length} quizzes`);

    // ── 3. Questions ──────────────────────────────────────────
    console.log(`\n❓ Đang tạo ${TOTAL_QUIZZES * QUESTIONS_PER_QUIZ} questions...`);

    const templates = [
      { q: 'Câu hỏi lý thuyết số {n}?', opts: ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'], correct: 0, exp: 'Giải thích cho câu hỏi lý thuyết.' },
      { q: 'Bài tập thực hành số {n}?', opts: ['Phương án 1', 'Phương án 2', 'Phương án 3', 'Phương án 4'], correct: 1, exp: 'Hướng dẫn giải bài tập thực hành.' },
      { q: 'Kiến thức nâng cao số {n}?', opts: ['Lựa chọn X', 'Lựa chọn Y', 'Lựa chọn Z', 'Lựa chọn W'], correct: 2, exp: 'Giải thích kiến thức nâng cao.' },
    ];

    const allQuestions: any[] = [];
    let qCounter = 0;

    for (let qi = 0; qi < allQuizzes.length; qi++) {
      const batchQuestions: any[] = [];
      for (let qj = 0; qj < QUESTIONS_PER_QUIZ; qj++) {
        const tpl = templates[qj % templates.length];
        qCounter++;
        batchQuestions.push({
          questionText: tpl.q.replace('{n}', String(qCounter)),
          options: tpl.opts,
          correctAnswerIndex: tpl.correct,
          explanation: tpl.exp,
          quiz: allQuizzes[qi]._id,
        });
      }
      const created = await QuestionModel.insertMany(batchQuestions);
      const questionIds = created.map((q: any) => q._id);

      await QuizModel.findByIdAndUpdate(allQuizzes[qi]._id, { question: questionIds });
      allQuestions.push(...created);

      if ((qi + 1) % 200 === 0) {
        const pct = Math.round(((qi + 1) / allQuizzes.length) * 100);
        console.log(`  📦 ${qi + 1}/${allQuizzes.length} quizzes (${pct}%) — questions created`);
      }
    }
    console.log(`  ✅ ${allQuestions.length} questions`);

    // ── 4. Results ────────────────────────────────────────────
    const totalResults = regularUsers.length * allQuizzes.length;
    console.log(`\n📊 Đang tạo ${totalResults.toLocaleString()} kết quả...`);

    let resultCount = 0;
    const userBatchSize = 100;

    for (let ui = 0; ui < regularUsers.length; ui += userBatchSize) {
      const userSlice = regularUsers.slice(ui, ui + userBatchSize);

      const resultsBatch: any[] = [];
      for (const user of userSlice) {
        for (const quiz of allQuizzes) {
          const qsForQuiz = allQuestions.filter(
            (q: any) => q.quiz.toString() === quiz._id.toString()
          );

          const answers = qsForQuiz.map((q: any) => {
            const result = pickRandomCorrectness();
            return {
              questionId: q._id.toString(),
              selectedIndex: result.selectedIndex,
              isCorrect: result.isCorrect,
            };
          });

          const correctCount = answers.filter((a: any) => a.isCorrect).length;
          const score = Math.round((correctCount / qsForQuiz.length) * 100);

          resultsBatch.push({
            userId: user._id,
            quizId: quiz._id,
            answers,
            score,
          });
        }
      }

      for (let i = 0; i < resultsBatch.length; i += RESULTS_BATCH) {
        const chunk = resultsBatch.slice(i, i + RESULTS_BATCH);
        await ResultModel.insertMany(chunk);
        resultCount += chunk.length;
      }

      const userPct = Math.round((Math.min(ui + userBatchSize, regularUsers.length) / regularUsers.length) * 100);
      const elapsed = Math.round((Date.now() - startTime) / 1000);
      console.log(`  👤 Users ${ui + 1}-${Math.min(ui + userBatchSize, regularUsers.length)}/${regularUsers.length} (${userPct}%) — ${resultCount.toLocaleString()} results — ${elapsed}s`);
    }

    const totalElapsed = Math.round((Date.now() - startTime) / 1000);

    // ── Summary ───────────────────────────────────────────────
    console.log('\n' + '='.repeat(55));
    console.log('🎉 SEED BIG DATA HOÀN TẤT!');
    console.log('='.repeat(55));
    console.log(`\n📊 Tổng kết:`);
    console.log(`  👤 Users:     ${allUsers.length.toLocaleString()} (1 admin, 1 teacher, ${regularUsers.length.toLocaleString()} user)`);
    console.log(`  📝 Quizzes:   ${allQuizzes.length.toLocaleString()}`);
    console.log(`  ❓ Questions: ${allQuestions.length.toLocaleString()} (${QUESTIONS_PER_QUIZ}/quiz)`);
    console.log(`  📊 Results:   ${resultCount.toLocaleString()} (mỗi user làm ${allQuizzes.length} quiz)`);
    console.log(`\n⏱  Thời gian:  ${Math.floor(totalElapsed / 60)}p ${totalElapsed % 60}s`);
    console.log(`\n🔑 Tất cả mật khẩu: 123456`);
    console.log(`\n📧 Tài khoản:`);
    console.log(`  • Admin:   admin@gmail.com / 123456`);
    console.log(`  • Teacher: teacher@gmail.com / 123456`);
    console.log(`  • User 1:  user1@gmail.com / 123456`);
    console.log(`  • ...`);
    console.log(`  • User N:  user{N}@gmail.com / 123456`);
    console.log('');

    await closeDB();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Lỗi khi seed big data:', error);
    await closeDB();
    process.exit(1);
  }
}

seed();
