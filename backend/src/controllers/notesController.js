/**
 * Notes Controller
 * Handles all note-related operations
 */

const db = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

/**
 * Get all notes for user
 * GET /api/notes
 * Query params: subjectId, topicId, search, important
 */
exports.getAllNotes = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { subjectId, topicId, search, important } = req.query;

    let query = `
      SELECT n.*, s.name as subject_name, s.color as subject_color, 
             t.name as topic_name
      FROM notes n
      LEFT JOIN subjects s ON n.subject_id = s.id AND s.user_id = n.user_id
      LEFT JOIN topics t ON n.topic_id = t.id AND t.user_id = n.user_id
      WHERE n.user_id = ?
    `;
    const params = [userId];

    if (subjectId) {
      query += ' AND n.subject_id = ?';
      params.push(subjectId);
    }

    if (topicId) {
      query += ' AND n.topic_id = ?';
      params.push(topicId);
    }

    if (important === 'true') {
      query += ' AND n.is_important = TRUE';
    }

    if (search) {
      query += ' AND MATCH(n.title, n.content) AGAINST(? IN NATURAL LANGUAGE MODE)';
      params.push(search);
    }

    query += ' ORDER BY n.updated_at DESC';

    const [notes] = await db.query(query, params);

    // Parse tags JSON
    notes.forEach(note => {
      if (note.tags) {
        if (typeof note.tags === 'string') {
          try {
            note.tags = JSON.parse(note.tags);
          } catch (e) {
            note.tags = [];
          }
        }
      } else {
        note.tags = [];
      }
    });

    res.json({
      success: true,
      count: notes.length,
      data: notes
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single note by ID
 * GET /api/notes/:id
 */
exports.getNoteById = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const noteId = req.params.id;

    const [notes] = await db.query(
      `SELECT n.*, s.name as subject_name, s.color as subject_color, 
              t.name as topic_name
       FROM notes n
       LEFT JOIN subjects s ON n.subject_id = s.id AND s.user_id = n.user_id
       LEFT JOIN topics t ON n.topic_id = t.id AND t.user_id = n.user_id
       WHERE n.id = ? AND n.user_id = ?`,
      [noteId, userId]
    );

    if (notes.length === 0) {
      throw new AppError('Note not found', 404);
    }

    const note = notes[0];
    if (note.tags) {
      if (typeof note.tags === 'string') {
        try {
          note.tags = JSON.parse(note.tags);
        } catch (e) {
          note.tags = [];
        }
      }
    } else {
      note.tags = [];
    }

    // Get highlights for this note
    const [highlights] = await db.query(
      'SELECT * FROM highlights WHERE note_id = ? AND user_id = ? ORDER BY position',
      [noteId, userId]
    );

    res.json({
      success: true,
      data: {
        ...note,
        highlights
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create new note
 * POST /api/notes
 */
exports.createNote = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { title, content, subjectId, topicId, tags, isImportant } = req.body;

    if (!title || !content) {
      throw new AppError('Title and content are required', 400);
    }

    const tagsJson = tags ? JSON.stringify(tags) : null;

    const [result] = await db.query(
      `INSERT INTO notes (user_id, subject_id, topic_id, title, content, tags, is_important)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, subjectId || null, topicId || null, title, content, tagsJson, isImportant || false]
    );

    res.status(201).json({
      success: true,
      message: 'Note created successfully',
      data: {
        id: result.insertId
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update note
 * PUT /api/notes/:id
 */
exports.updateNote = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const noteId = req.params.id;
    const { title, content, subjectId, topicId, tags, isImportant } = req.body;

    // Verify ownership
    const [existing] = await db.query(
      'SELECT id FROM notes WHERE id = ? AND user_id = ?',
      [noteId, userId]
    );

    if (existing.length === 0) {
      throw new AppError('Note not found', 404);
    }

    const tagsJson = tags ? JSON.stringify(tags) : null;

    await db.query(
      `UPDATE notes 
       SET title = COALESCE(?, title),
           content = COALESCE(?, content),
           subject_id = COALESCE(?, subject_id),
           topic_id = COALESCE(?, topic_id),
           tags = COALESCE(?, tags),
           is_important = COALESCE(?, is_important)
       WHERE id = ? AND user_id = ?`,
      [title, content, subjectId, topicId, tagsJson, isImportant, noteId, userId]
    );

    res.json({
      success: true,
      message: 'Note updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete note
 * DELETE /api/notes/:id
 */
exports.deleteNote = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const noteId = req.params.id;

    const [result] = await db.query(
      'DELETE FROM notes WHERE id = ? AND user_id = ?',
      [noteId, userId]
    );

    if (result.affectedRows === 0) {
      throw new AppError('Note not found', 404);
    }

    res.json({
      success: true,
      message: 'Note deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark note as revised
 * POST /api/notes/:id/revise
 */
exports.markAsRevised = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const noteId = req.params.id;

    await db.query(
      'UPDATE notes SET last_revised = NOW() WHERE id = ? AND user_id = ?',
      [noteId, userId]
    );

    res.json({
      success: true,
      message: 'Note marked as revised'
    });
  } catch (error) {
    next(error);
  }
};
