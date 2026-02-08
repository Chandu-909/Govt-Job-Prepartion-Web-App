/**
 * Subjects & Topics Controller
 * Manages subjects and topics organization
 */

const db = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

// =============== SUBJECTS ===============

/**
 * Get all subjects
 * GET /api/subjects
 */
exports.getAllSubjects = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const [subjects] = await db.query(
      `SELECT s.*,
              COUNT(DISTINCT n.id) as note_count,
              COUNT(DISTINCT t.id) as topic_count
       FROM subjects s
       LEFT JOIN notes n ON s.id = n.subject_id AND n.user_id = s.user_id
       LEFT JOIN topics t ON s.id = t.subject_id AND t.user_id = s.user_id
       WHERE s.user_id = ?
       GROUP BY s.id
       ORDER BY s.created_at DESC`,
      [userId]
    );

    res.json({
      success: true,
      count: subjects.length,
      data: subjects
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create subject
 * POST /api/subjects
 */
exports.createSubject = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { name, description, color } = req.body;

    if (!name) {
      throw new AppError('Subject name is required', 400);
    }

    const [result] = await db.query(
      `INSERT INTO subjects (user_id, name, description, color)
       VALUES (?, ?, ?, ?)`,
      [userId, name, description || null, color || '#3B82F6']
    );

    res.status(201).json({
      success: true,
      message: 'Subject created successfully',
      data: {
        id: result.insertId
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update subject
 * PUT /api/subjects/:id
 */
exports.updateSubject = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const subjectId = req.params.id;
    const { name, description, color } = req.body;

    const [result] = await db.query(
      `UPDATE subjects 
       SET name = COALESCE(?, name),
           description = COALESCE(?, description),
           color = COALESCE(?, color)
       WHERE id = ? AND user_id = ?`,
      [name, description, color, subjectId, userId]
    );

    if (result.affectedRows === 0) {
      throw new AppError('Subject not found', 404);
    }

    res.json({
      success: true,
      message: 'Subject updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete subject
 * DELETE /api/subjects/:id
 */
exports.deleteSubject = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const subjectId = req.params.id;

    const [result] = await db.query(
      'DELETE FROM subjects WHERE id = ? AND user_id = ?',
      [subjectId, userId]
    );

    if (result.affectedRows === 0) {
      throw new AppError('Subject not found', 404);
    }

    res.json({
      success: true,
      message: 'Subject deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// =============== TOPICS ===============

/**
 * Get topics by subject
 * GET /api/subjects/:subjectId/topics
 */
exports.getTopicsBySubject = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const subjectId = req.params.subjectId;

    const [topics] = await db.query(
      `SELECT t.*,
              COUNT(DISTINCT n.id) as note_count
       FROM topics t
       LEFT JOIN notes n ON t.id = n.topic_id AND n.user_id = t.user_id
       WHERE t.subject_id = ? AND t.user_id = ?
       GROUP BY t.id
       ORDER BY t.created_at DESC`,
      [subjectId, userId]
    );

    res.json({
      success: true,
      count: topics.length,
      data: topics
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create topic
 * POST /api/subjects/:subjectId/topics
 */
exports.createTopic = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const subjectId = req.params.subjectId;
    const { name, description } = req.body;

    if (!name) {
      throw new AppError('Topic name is required', 400);
    }

    // Verify subject belongs to user
    const [subjects] = await db.query(
      'SELECT id FROM subjects WHERE id = ? AND user_id = ?',
      [subjectId, userId]
    );

    if (subjects.length === 0) {
      throw new AppError('Subject not found', 404);
    }

    const [result] = await db.query(
      `INSERT INTO topics (subject_id, user_id, name, description)
       VALUES (?, ?, ?, ?)`,
      [subjectId, userId, name, description || null]
    );

    res.status(201).json({
      success: true,
      message: 'Topic created successfully',
      data: {
        id: result.insertId
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update topic
 * PUT /api/topics/:id
 */
exports.updateTopic = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const topicId = req.params.id;
    const { name, description } = req.body;

    const [result] = await db.query(
      `UPDATE topics 
       SET name = COALESCE(?, name),
           description = COALESCE(?, description)
       WHERE id = ? AND user_id = ?`,
      [name, description, topicId, userId]
    );

    if (result.affectedRows === 0) {
      throw new AppError('Topic not found', 404);
    }

    res.json({
      success: true,
      message: 'Topic updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete topic
 * DELETE /api/topics/:id
 */
exports.deleteTopic = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const topicId = req.params.id;

    const [result] = await db.query(
      'DELETE FROM topics WHERE id = ? AND user_id = ?',
      [topicId, userId]
    );

    if (result.affectedRows === 0) {
      throw new AppError('Topic not found', 404);
    }

    res.json({
      success: true,
      message: 'Topic deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
