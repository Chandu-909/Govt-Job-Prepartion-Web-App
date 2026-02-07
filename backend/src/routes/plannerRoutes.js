/**
 * Study Planner Routes
 */

const express = require('express');
const router = express.Router();
const plannerController = require('../controllers/plannerController');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Dashboard
router.get('/dashboard', plannerController.getDashboardStats);

// Study sessions
router.get('/sessions', plannerController.getStudySessions);
router.post('/sessions', plannerController.createStudySession);
router.put('/sessions/:id', plannerController.updateStudySession);
router.delete('/sessions/:id', plannerController.deleteStudySession);

// Study goals
router.get('/goals', plannerController.getStudyGoals);
router.post('/goals', plannerController.createStudyGoal);

// Important dates
router.get('/dates', plannerController.getImportantDates);
router.post('/dates', plannerController.createImportantDate);
router.delete('/dates/:id', plannerController.deleteImportantDate);

module.exports = router;
