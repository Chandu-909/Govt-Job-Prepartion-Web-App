/**
 * Subjects & Topics Routes
 */

const express = require('express');
const router = express.Router();
const subjectsController = require('../controllers/subjectsController');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Subject routes
router.get('/', subjectsController.getAllSubjects);
router.post('/', subjectsController.createSubject);
router.put('/:id', subjectsController.updateSubject);
router.delete('/:id', subjectsController.deleteSubject);

// Topic routes
router.get('/:subjectId/topics', subjectsController.getTopicsBySubject);
router.post('/:subjectId/topics', subjectsController.createTopic);

module.exports = router;
