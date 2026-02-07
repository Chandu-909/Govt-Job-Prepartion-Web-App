/**
 * Flashcards Routes
 */

const express = require('express');
const router = express.Router();
const flashcardsController = require('../controllers/flashcardsController');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

router.get('/', flashcardsController.getAllFlashcards);
router.get('/due-today', flashcardsController.getDueFlashcards);
router.get('/stats', flashcardsController.getFlashcardStats);
router.post('/', flashcardsController.createFlashcard);
router.put('/:id', flashcardsController.updateFlashcard);
router.post('/:id/review', flashcardsController.reviewFlashcard);
router.delete('/:id', flashcardsController.deleteFlashcard);

module.exports = router;
