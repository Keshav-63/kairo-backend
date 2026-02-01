import express from 'express';
import {
  queryPipeline,
  getQueryHistory,
  getArchivedRecordings
} from '../controllers/dataController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   POST /api/data/query
// @desc    Send a query to the AI pipeline
router.post('/query', protect, queryPipeline);

// @route   GET /api/data/history
// @desc    Get the user's query history
router.get('/history', protect, getQueryHistory);

// @route   GET /api/data/recordings
// @desc    Get list of archived recordings from Google Drive
router.get('/recordings', protect, getArchivedRecordings);

export default router;