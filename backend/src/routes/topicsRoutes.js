/**
 * Topics Routes (Individual Topic Operations)
 */

const express = require('express');
const router = express.Router();
const subjectsController = require('../controllers/subjectsController');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

router.put('/:id', subjectsController.updateTopic);
router.delete('/:id', subjectsController.deleteTopic);

module.exports = router;
