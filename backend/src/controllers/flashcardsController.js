/**
 * Flashcards Controller
 * Handles flashcard creation and spaced repetition
 */

const db = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

/**
 * Calculate next review date based on difficulty and review count
 * Spaced repetition algorithm
 */
const calculateNextReview = (difficulty, reviewCount) => {
  const intervals = {
    easy: [1, 3, 7, 14, 30, 60],
    medium: [1, 2, 5, 10, 20, 40],
    hard: [1, 1, 3, 7, 14, 28]
  };

  const days = intervals[difficulty] || intervals.medium;
  const index = Math.min(reviewCount, days.length - 1);
  const daysToAdd = days[index];

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + daysToAdd);
  return nextDate.toISOString().split('T')[0];
};

/**
 * Get all flashcards
 * GET /api/flashcards
 */
exports.getAllFlashcards = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { subjectId, topicId, dueOnly } = req.query;

    let query = `
      SELECT f.*, s.name as subject_name, t.name as topic_name
      FROM flashcards f
      LEFT JOIN subjects s ON f.subject_id = s.id AND s.user_id = f.user_id
      LEFT JOIN topics t ON f.topic_id = t.id AND t.user_id = f.user_id
      WHERE f.user_id = ?
    `;
    const params = [userId];

    if (subjectId) {
      query += ' AND f.subject_id = ?';
      params.push(subjectId);
    }

    if (topicId) {
      query += ' AND f.topic_id = ?';
      params.push(topicId);
    }

    if (dueOnly === 'true') {
      query += ' AND (f.next_review IS NULL OR f.next_review <= CURDATE())';
    }

    query += ' ORDER BY f.next_review ASC, f.created_at DESC';

    const [flashcards] = await db.query(query, params);

    res.json({
      success: true,
      count: flashcards.length,
      data: flashcards
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get flashcards due for review today
 * GET /api/flashcards/due-today
 */
exports.getDueFlashcards = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const [flashcards] = await db.query(
      `SELECT f.*, s.name as subject_name, s.color as subject_color, 
              t.name as topic_name
       FROM flashcards f
       LEFT JOIN subjects s ON f.subject_id = s.id AND s.user_id = f.user_id
       LEFT JOIN topics t ON f.topic_id = t.id AND t.user_id = f.user_id
       WHERE f.user_id = ? AND (f.next_review IS NULL OR f.next_review <= CURDATE())
       ORDER BY f.next_review ASC`,
      [userId]
    );

    res.json({
      success: true,
      count: flashcards.length,
      data: flashcards
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create flashcard
 * POST /api/flashcards
 */
exports.createFlashcard = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { frontText, backText, subjectId, topicId, difficulty } = req.body;

    if (!frontText || !backText) {
      throw new AppError('Front text and back text are required', 400);
    }

    const nextReview = calculateNextReview(difficulty || 'medium', 0);

    const [result] = await db.query(
      `INSERT INTO flashcards (user_id, subject_id, topic_id, front_text, back_text, difficulty, next_review)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, subjectId || null, topicId || null, frontText, backText, difficulty || 'medium', nextReview]
    );

    res.status(201).json({
      success: true,
      message: 'Flashcard created successfully',
      data: {
        id: result.insertId,
        nextReview
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update flashcard
 * PUT /api/flashcards/:id
 */
exports.updateFlashcard = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const flashcardId = req.params.id;
    const { frontText, backText, difficulty } = req.body;

    const [result] = await db.query(
      `UPDATE flashcards 
       SET front_text = COALESCE(?, front_text),
           back_text = COALESCE(?, back_text),
           difficulty = COALESCE(?, difficulty)
       WHERE id = ? AND user_id = ?`,
      [frontText, backText, difficulty, flashcardId, userId]
    );

    if (result.affectedRows === 0) {
      throw new AppError('Flashcard not found', 404);
    }

    res.json({
      success: true,
      message: 'Flashcard updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Review flashcard (mark as reviewed and update next review date)
 * POST /api/flashcards/:id/review
 */
exports.reviewFlashcard = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const flashcardId = req.params.id;
    const { newDifficulty } = req.body; // User can adjust difficulty after review

    // Get current flashcard
    const [flashcards] = await db.query(
      'SELECT review_count, difficulty FROM flashcards WHERE id = ? AND user_id = ?',
      [flashcardId, userId]
    );

    if (flashcards.length === 0) {
      throw new AppError('Flashcard not found', 404);
    }

    const flashcard = flashcards[0];
    const difficulty = newDifficulty || flashcard.difficulty;
    const newReviewCount = flashcard.review_count + 1;
    const nextReview = calculateNextReview(difficulty, newReviewCount);

    await db.query(
      `UPDATE flashcards 
       SET review_count = review_count + 1,
           difficulty = ?,
           next_review = ?
       WHERE id = ? AND user_id = ?`,
      [difficulty, nextReview, flashcardId, userId]
    );

    res.json({
      success: true,
      message: 'Flashcard reviewed successfully',
      data: {
        nextReview,
        reviewCount: newReviewCount
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete flashcard
 * DELETE /api/flashcards/:id
 */
exports.deleteFlashcard = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const flashcardId = req.params.id;

    const [result] = await db.query(
      'DELETE FROM flashcards WHERE id = ? AND user_id = ?',
      [flashcardId, userId]
    );

    if (result.affectedRows === 0) {
      throw new AppError('Flashcard not found', 404);
    }

    res.json({
      success: true,
      message: 'Flashcard deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get flashcard statistics
 * GET /api/flashcards/stats
 */
exports.getFlashcardStats = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const [stats] = await db.query(
      `SELECT 
         COUNT(*) as total_flashcards,
         COUNT(CASE WHEN next_review <= CURDATE() THEN 1 END) as due_today,
         COUNT(CASE WHEN next_review > CURDATE() THEN 1 END) as scheduled,
         AVG(review_count) as avg_reviews,
         COUNT(CASE WHEN difficulty = 'easy' THEN 1 END) as easy_cards,
         COUNT(CASE WHEN difficulty = 'medium' THEN 1 END) as medium_cards,
         COUNT(CASE WHEN difficulty = 'hard' THEN 1 END) as hard_cards
       FROM flashcards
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
