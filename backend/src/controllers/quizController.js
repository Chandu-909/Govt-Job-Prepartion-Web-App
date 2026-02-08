/**
 * Quiz Controller
 * Handles quiz creation, attempts, and scoring
 */

const db = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

/**
 * Get all quizzes
 * GET /api/quizzes
 */
exports.getAllQuizzes = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { subjectId, topicId } = req.query;

    let query = `
      SELECT q.*, s.name as subject_name, t.name as topic_name,
             COUNT(DISTINCT qs.id) as question_count,
             COUNT(DISTINCT qa.id) as attempt_count,
             AVG(qa.score) as average_score
      FROM quizzes q
      LEFT JOIN subjects s ON q.subject_id = s.id AND s.user_id = q.user_id
      LEFT JOIN topics t ON q.topic_id = t.id AND t.user_id = q.user_id
      LEFT JOIN questions qs ON q.id = qs.quiz_id
      LEFT JOIN quiz_attempts qa ON q.id = qa.quiz_id AND qa.user_id = ?
      WHERE q.user_id = ?
    `;
    const params = [userId, userId];

    if (subjectId) {
      query += ' AND q.subject_id = ?';
      params.push(subjectId);
    }

    if (topicId) {
      query += ' AND q.topic_id = ?';
      params.push(topicId);
    }

    query += ' GROUP BY q.id ORDER BY q.created_at DESC';

    const [quizzes] = await db.query(query, params);

    res.json({
      success: true,
      count: quizzes.length,
      data: quizzes
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get quiz by ID with questions
 * GET /api/quizzes/:id
 */
exports.getQuizById = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const quizId = req.params.id;

    const [quizzes] = await db.query(
      `SELECT q.*, s.name as subject_name, t.name as topic_name
       FROM quizzes q
       LEFT JOIN subjects s ON q.subject_id = s.id AND s.user_id = q.user_id
       LEFT JOIN topics t ON q.topic_id = t.id AND t.user_id = q.user_id
       WHERE q.id = ? AND q.user_id = ?`,
      [quizId, userId]
    );

    if (quizzes.length === 0) {
      throw new AppError('Quiz not found', 404);
    }

    const quiz = quizzes[0];

    // Get questions (without showing correct answers for fresh attempts)
    const [questions] = await db.query(
      `SELECT id, question_text, option_a, option_b, option_c, option_d, difficulty
       FROM questions WHERE quiz_id = ?`,
      [quizId]
    );

    res.json({
      success: true,
      data: {
        ...quiz,
        questions
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create quiz
 * POST /api/quizzes
 */
exports.createQuiz = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { title, description, subjectId, topicId, timeLimitMinutes, passingScore, questions } = req.body;

    if (!title || !questions || questions.length === 0) {
      throw new AppError('Title and at least one question are required', 400);
    }

    // Insert quiz
    const [quizResult] = await db.query(
      `INSERT INTO quizzes (user_id, subject_id, topic_id, title, description, time_limit_minutes, passing_score)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, subjectId || null, topicId || null, title, description || null, timeLimitMinutes || null, passingScore || 60]
    );

    const quizId = quizResult.insertId;

    // Insert questions
    for (const q of questions) {
      await db.query(
        `INSERT INTO questions (quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation, difficulty)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [quizId, q.questionText, q.optionA, q.optionB, q.optionC, q.optionD, q.correctOption, q.explanation || null, q.difficulty || 'medium']
      );
    }

    res.status(201).json({
      success: true,
      message: 'Quiz created successfully',
      data: {
        id: quizId
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Submit quiz attempt
 * POST /api/quizzes/:id/submit
 */
exports.submitQuizAttempt = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const quizId = req.params.id;
    const { answers, timeTakenMinutes } = req.body; // answers: [{ questionId, selectedOption }]

    if (!answers || answers.length === 0) {
      throw new AppError('Answers are required', 400);
    }

    // Get quiz details and correct answers
    const [quizzes] = await db.query(
      'SELECT passing_score FROM quizzes WHERE id = ?',
      [quizId]
    );

    if (quizzes.length === 0) {
      throw new AppError('Quiz not found', 404);
    }

    const quizPassingScore = quizzes[0].passing_score;

    const [questions] = await db.query(
      'SELECT id, correct_option FROM questions WHERE quiz_id = ?',
      [quizId]
    );

    const correctAnswersMap = {};
    questions.forEach(q => {
      correctAnswersMap[q.id] = q.correct_option;
    });

    // Calculate score
    let correctCount = 0;
    const results = [];

    for (const answer of answers) {
      // Skip answers for questions not in this quiz
      if (!correctAnswersMap.hasOwnProperty(answer.questionId)) continue;

      const isCorrect = correctAnswersMap[answer.questionId] === answer.selectedOption;
      if (isCorrect) correctCount++;
      
      results.push({
        questionId: answer.questionId,
        selectedOption: answer.selectedOption,
        correctOption: correctAnswersMap[answer.questionId],
        isCorrect
      });
    }

    const totalQuestions = questions.length;
    const score = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;

    // Save attempt
    const [attemptResult] = await db.query(
      `INSERT INTO quiz_attempts (user_id, quiz_id, score, total_questions, correct_answers, time_taken_minutes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, quizId, score, totalQuestions, correctCount, timeTakenMinutes || null]
    );

    const attemptId = attemptResult.insertId;

    // Save individual answers
    for (const result of results) {
      await db.query(
        `INSERT INTO user_answers (attempt_id, question_id, selected_option, is_correct)
         VALUES (?, ?, ?, ?)`,
        [attemptId, result.questionId, result.selectedOption, result.isCorrect]
      );
    }

    // Get detailed results with explanations
    const [detailedResults] = await db.query(
      `SELECT q.id, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, 
              q.correct_option, q.explanation, ua.selected_option, ua.is_correct
       FROM questions q
       JOIN user_answers ua ON q.id = ua.question_id
       WHERE ua.attempt_id = ?`,
      [attemptId]
    );

    res.json({
      success: true,
      message: 'Quiz submitted successfully',
      data: {
        attemptId,
        score: parseFloat(score.toFixed(2)),
        correctAnswers: correctCount,
        totalQuestions,
        passed: score >= quizPassingScore,
        results: detailedResults
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get quiz attempts history
 * GET /api/quizzes/:id/attempts
 */
exports.getQuizAttempts = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const quizId = req.params.id;

    const [attempts] = await db.query(
      `SELECT * FROM quiz_attempts 
       WHERE user_id = ? AND quiz_id = ?
       ORDER BY completed_at DESC`,
      [userId, quizId]
    );

    res.json({
      success: true,
      count: attempts.length,
      data: attempts
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's overall quiz statistics
 * GET /api/quizzes/stats
 */
exports.getQuizStats = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const [stats] = await db.query(
      `SELECT 
         COUNT(DISTINCT quiz_id) as total_quizzes_taken,
         COUNT(*) as total_attempts,
         AVG(score) as average_score,
         MAX(score) as best_score,
         SUM(correct_answers) as total_correct,
         SUM(total_questions) as total_questions
       FROM quiz_attempts
       WHERE user_id = ?`,
      [userId]
    );

    res.json({
      success: true,
      data: stats[0]
    });
  } catch (error) {
    next(error);
  }
};
