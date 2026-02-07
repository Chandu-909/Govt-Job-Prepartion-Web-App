/**
 * Notes Routes
 */

const express = require('express');
const router = express.Router();
const notesController = require('../controllers/notesController');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

router.get('/', notesController.getAllNotes);
router.get('/:id', notesController.getNoteById);
router.post('/', notesController.createNote);
router.put('/:id', notesController.updateNote);
router.delete('/:id', notesController.deleteNote);
router.post('/:id/revise', notesController.markAsRevised);

module.exports = router;
