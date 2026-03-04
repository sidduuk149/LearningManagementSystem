const express = require('express');
const router = express.Router();
const { ProgressController, updateProgressValidation } = require('./progress.controller');
const authMiddleware = require('../../middleware/authMiddleware');

router.get('/subjects/:subjectId', authMiddleware, ProgressController.getSubjectProgress);
router.get('/videos/:videoId', authMiddleware, ProgressController.getVideoProgress);
router.post('/videos/:videoId', authMiddleware, updateProgressValidation, ProgressController.updateVideoProgress);

module.exports = router;
