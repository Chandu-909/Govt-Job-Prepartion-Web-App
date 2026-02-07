/**
 * Quiz Routes
 */

const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

router.get('/', quizController.getAllQuizzes);
router.get('/stats', quizController.getQuizStats);
router.get('/:id', quizController.getQuizById);
router.post('/', quizController.createQuiz);
router.post('/:id/submit', quizController.submitQuizAttempt);
router.get('/:id/attempts', quizController.getQuizAttempts);

module.exports = router;
