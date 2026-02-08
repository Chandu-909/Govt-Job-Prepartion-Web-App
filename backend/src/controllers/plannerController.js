/**
 * Study Planner Controller
 * Manages study sessions, goals, and important dates
 */

const db = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

// =============== STUDY SESSIONS ===============

/**
 * Get study sessions
 * GET /api/planner/sessions
 */
exports.getStudySessions = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { startDate, endDate, subjectId } = req.query;

    let query = `
      SELECT ss.*, s.name as subject_name, s.color as subject_color,
             t.name as topic_name
      FROM study_sessions ss
      LEFT JOIN subjects s ON ss.subject_id = s.id AND s.user_id = ss.user_id
      LEFT JOIN topics t ON ss.topic_id = t.id AND t.user_id = ss.user_id
      WHERE ss.user_id = ?
    `;
    const params = [userId];

    if (startDate) {
      query += ' AND ss.session_date >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND ss.session_date <= ?';
      params.push(endDate);
    }

    if (subjectId) {
      query += ' AND ss.subject_id = ?';
      params.push(subjectId);
    }

    query += ' ORDER BY ss.session_date DESC, ss.start_time DESC';

    const [sessions] = await db.query(query, params);

    res.json({
      success: true,
      count: sessions.length,
      data: sessions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create study session
 * POST /api/planner/sessions
 */
exports.createStudySession = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { sessionDate, startTime, endTime, subjectId, topicId, notes, durationMinutes } = req.body;

    if (!sessionDate) {
      throw new AppError('Session date is required', 400);
    }

    const [result] = await db.query(
      `INSERT INTO study_sessions (user_id, subject_id, topic_id, session_date, start_time, end_time, duration_minutes, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, subjectId || null, topicId || null, sessionDate, startTime || null, endTime || null, durationMinutes || null, notes || null]
    );

    res.status(201).json({
      success: true,
      message: 'Study session created successfully',
      data: {
        id: result.insertId
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update study session
 * PUT /api/planner/sessions/:id
 */
exports.updateStudySession = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const sessionId = req.params.id;
    const { sessionDate, startTime, endTime, durationMinutes, notes, completed } = req.body;

    const [result] = await db.query(
      `UPDATE study_sessions 
       SET session_date = COALESCE(?, session_date),
           start_time = COALESCE(?, start_time),
           end_time = COALESCE(?, end_time),
           duration_minutes = COALESCE(?, duration_minutes),
           notes = COALESCE(?, notes),
           completed = COALESCE(?, completed)
       WHERE id = ? AND user_id = ?`,
      [sessionDate, startTime, endTime, durationMinutes, notes, completed, sessionId, userId]
    );

    if (result.affectedRows === 0) {
      throw new AppError('Study session not found', 404);
    }

    res.json({
      success: true,
      message: 'Study session updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete study session
 * DELETE /api/planner/sessions/:id
 */
exports.deleteStudySession = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const sessionId = req.params.id;

    const [result] = await db.query(
      'DELETE FROM study_sessions WHERE id = ? AND user_id = ?',
      [sessionId, userId]
    );

    if (result.affectedRows === 0) {
      throw new AppError('Study session not found', 404);
    }

    res.json({
      success: true,
      message: 'Study session deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// =============== STUDY GOALS ===============

/**
 * Get study goals
 * GET /api/planner/goals
 */
exports.getStudyGoals = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { active } = req.query;

    let query = 'SELECT * FROM study_goals WHERE user_id = ?';
    const params = [userId];

    if (active === 'true') {
      query += ' AND end_date >= CURDATE()';
    }

    query += ' ORDER BY start_date DESC';

    const [goals] = await db.query(query, params);

    // Calculate progress for each goal
    for (const goal of goals) {
      const [progress] = await db.query(
        `SELECT 
           COALESCE(SUM(duration_minutes), 0) / 60 as hours_completed,
           COUNT(DISTINCT topic_id) as topics_completed
         FROM study_sessions
         WHERE user_id = ? AND session_date BETWEEN ? AND ? AND completed = TRUE`,
        [userId, goal.start_date, goal.end_date]
      );

      const goalProgress = progress[0];
      goal.progress = {
        hours_completed: parseFloat(goalProgress.hours_completed || 0),
        topics_completed: parseInt(goalProgress.topics_completed || 0)
      };
    }

    res.json({
      success: true,
      count: goals.length,
      data: goals
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create study goal
 * POST /api/planner/goals
 */
exports.createStudyGoal = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { goalType, targetHours, targetTopics, startDate, endDate } = req.body;

    if (!goalType || !startDate || !endDate) {
      throw new AppError('Goal type, start date, and end date are required', 400);
    }

    const [result] = await db.query(
      `INSERT INTO study_goals (user_id, goal_type, target_hours, target_topics, start_date, end_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, goalType, targetHours || null, targetTopics || null, startDate, endDate]
    );

    res.status(201).json({
      success: true,
      message: 'Study goal created successfully',
      data: {
        id: result.insertId
      }
    });
  } catch (error) {
    next(error);
  }
};

// =============== IMPORTANT DATES ===============

/**
 * Get important dates
 * GET /api/planner/dates
 */
exports.getImportantDates = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { upcoming } = req.query;

    let query = 'SELECT * FROM important_dates WHERE user_id = ?';
    const params = [userId];

    if (upcoming === 'true') {
      query += ' AND event_date >= CURDATE()';
    }

    query += ' ORDER BY event_date ASC';

    const [dates] = await db.query(query, params);

    res.json({
      success: true,
      count: dates.length,
      data: dates
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create important date
 * POST /api/planner/dates
 */
exports.createImportantDate = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { title, description, eventDate, eventType, reminderDaysBefore } = req.body;

    if (!title || !eventDate) {
      throw new AppError('Title and event date are required', 400);
    }

    const [result] = await db.query(
      `INSERT INTO important_dates (user_id, title, description, event_date, event_type, reminder_days_before)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, title, description || null, eventDate, eventType || 'other', reminderDaysBefore || 7]
    );

    res.status(201).json({
      success: true,
      message: 'Important date created successfully',
      data: {
        id: result.insertId
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete important date
 * DELETE /api/planner/dates/:id
 */
exports.deleteImportantDate = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const dateId = req.params.id;

    const [result] = await db.query(
      'DELETE FROM important_dates WHERE id = ? AND user_id = ?',
      [dateId, userId]
    );

    if (result.affectedRows === 0) {
      throw new AppError('Important date not found', 404);
    }

    res.json({
      success: true,
      message: 'Important date deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// =============== DASHBOARD STATS ===============

/**
 * Get dashboard statistics
 * GET /api/planner/dashboard
 */
exports.getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    // Study stats for current week
    const [weekStats] = await db.query(
      `SELECT 
         COUNT(*) as sessions_this_week,
         COALESCE(SUM(duration_minutes), 0) / 60 as hours_this_week,
         COUNT(DISTINCT subject_id) as subjects_covered
       FROM study_sessions
       WHERE user_id = ? AND session_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)`,
      [userId]
    );

    // Upcoming sessions
    const [upcomingSessions] = await db.query(
      `SELECT COUNT(*) as upcoming_sessions
       FROM study_sessions
       WHERE user_id = ? AND session_date >= CURDATE() AND completed = FALSE`,
      [userId]
    );

    // Notes count
    const [notesStats] = await db.query(
      `SELECT COUNT(*) as total_notes, COUNT(CASE WHEN is_important = TRUE THEN 1 END) as important_notes
       FROM notes WHERE user_id = ?`,
      [userId]
    );

    // Quiz stats
    const [quizStats] = await db.query(
      `SELECT COUNT(*) as total_attempts, AVG(score) as average_score
       FROM quiz_attempts WHERE user_id = ?`,
      [userId]
    );

    // Flashcards due
    const [flashcardStats] = await db.query(
      `SELECT COUNT(*) as due_today
       FROM flashcards WHERE user_id = ? AND next_review <= CURDATE()`,
      [userId]
    );

    // Next exam date
    const [examDate] = await db.query(
      `SELECT exam_date FROM users WHERE id = ?`,
      [userId]
    );

    const stats = weekStats[0];
    res.json({
      success: true,
      data: {
        studyStats: {
          sessions_this_week: parseInt(stats.sessions_this_week || 0),
          hours_this_week: parseFloat(stats.hours_this_week || 0),
          subjects_covered: parseInt(stats.subjects_covered || 0)
        },
        upcomingSessions: parseInt(upcomingSessions[0].upcoming_sessions || 0),
        notes: {
          total_notes: parseInt(notesStats[0].total_notes || 0),
          important_notes: parseInt(notesStats[0].important_notes || 0)
        },
        quizzes: {
          total_attempts: parseInt(quizStats[0].total_attempts || 0),
          average_score: parseFloat(quizStats[0].average_score || 0)
        },
        flashcardsDue: parseInt(flashcardStats[0].due_today || 0),
        examDate: examDate[0] ? examDate[0].exam_date : null
      }
    });
  } catch (error) {
    next(error);
  }
};
