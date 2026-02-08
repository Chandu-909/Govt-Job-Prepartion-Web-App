/**
 * Authentication Controller
 * Handles user registration, login, and profile management
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

/**
 * Generate JWT token
 */
const generateToken = (userId, email) => {
  if (!process.env.JWT_SECRET) {
    console.error('❌ JWT_SECRET is not defined in environment variables');
    throw new AppError('Internal Server Error', 500);
  }
  return jwt.sign(
    { userId, email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

/**
 * Register new user
 * POST /api/auth/register
 */
exports.register = async (req, res, next) => {
  try {
    const { email, password, fullName, targetExam, examDate } = req.body;

    // Validate input
    if (!email || !password || !fullName) {
      throw new AppError('Please provide email, password, and full name', 400);
    }

    // Check if user already exists
    const [existingUsers] = await db.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      throw new AppError('User with this email already exists', 409);
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Insert user
    const [result] = await db.query(
      `INSERT INTO users (email, password_hash, full_name, target_exam, exam_date) 
       VALUES (?, ?, ?, ?, ?)`,
      [email, passwordHash, fullName, targetExam || null, examDate || null]
    );

    const userId = result.insertId;

    // Create default user preferences
    await db.query(
      'INSERT INTO user_preferences (user_id) VALUES (?)',
      [userId]
    );

    // Generate token
    const token = generateToken(userId, email);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        id: userId,
        userId,
        email,
        fullName,
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      throw new AppError('Please provide email and password', 400);
    }

    // Find user
    const [users] = await db.query(
      'SELECT id, email, password_hash, full_name FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      throw new AppError('Invalid credentials', 401);
    }

    const user = users[0];

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    // Generate token
    const token = generateToken(user.id, user.email);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        id: user.id,
        userId: user.id,
        email: user.email,
        fullName: user.full_name,
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 * GET /api/auth/profile
 */
exports.getProfile = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const [users] = await db.query(
      `SELECT id, email, full_name, target_exam, exam_date, created_at 
       FROM users WHERE id = ?`,
      [userId]
    );

    if (users.length === 0) {
      throw new AppError('User not found', 404);
    }

    // Get user preferences
    const [preferences] = await db.query(
      'SELECT theme, default_study_hours, reminder_notifications, email_notifications FROM user_preferences WHERE user_id = ?',
      [userId]
    );

    const user = users[0];
    const pref = preferences[0] || {};

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          targetExam: user.target_exam,
          examDate: user.exam_date,
          createdAt: user.created_at
        },
        preferences: {
          theme: pref.theme,
          defaultStudyHours: pref.default_study_hours,
          reminderNotifications: pref.reminder_notifications,
          emailNotifications: pref.email_notifications
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user profile
 * PUT /api/auth/profile
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { fullName, targetExam, examDate } = req.body;

    await db.query(
      `UPDATE users 
       SET full_name = COALESCE(?, full_name),
           target_exam = COALESCE(?, target_exam),
           exam_date = COALESCE(?, exam_date)
       WHERE id = ?`,
      [fullName, targetExam, examDate, userId]
    );

    res.json({
      success: true,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user preferences
 * PUT /api/auth/preferences
 */
exports.updatePreferences = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { theme, defaultStudyHours, reminderNotifications, emailNotifications } = req.body;

    await db.query(
      `UPDATE user_preferences 
       SET theme = COALESCE(?, theme),
           default_study_hours = COALESCE(?, default_study_hours),
           reminder_notifications = COALESCE(?, reminder_notifications),
           email_notifications = COALESCE(?, email_notifications)
       WHERE user_id = ?`,
      [theme, defaultStudyHours, reminderNotifications, emailNotifications, userId]
    );

    res.json({
      success: true,
      message: 'Preferences updated successfully'
    });
  } catch (error) {
    next(error);
  }
};
