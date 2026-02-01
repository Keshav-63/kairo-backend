import asyncHandler from 'express-async-handler';
import History from '../../models/historyModel.js';
import { queryPipeline as queryPipelineService } from '../../services/pipelineApiService.js';
import { listUserFiles } from '../../services/googleDriveService.js';

// @desc    Send a query to the AI pipeline
// @route   POST /api/data/query
// @access  Private
const queryPipeline = asyncHandler(async (req, res) => {
  const { query } = req.body;
  const userId = req.user.userId;

  if (!query) {
    res.status(400);
    throw new Error('Query is required');
  }

  try {
    const result = await queryPipelineService(query, userId);
    // The Python pipeline already saves the history, so we just return the answer.
    res.status(200).json(result);
  } catch (error) {
    res.status(error.response?.status || 500);
    throw new Error(error.response?.data?.detail || 'An error occurred while querying the pipeline.');
  }
});

// @desc    Get the user's query history
// @route   GET /api/data/history
// @access  Private
const getQueryHistory = asyncHandler(async (req, res) => {
  const history = await History.find({ userId: req.user.userId }).sort({ timestamp: -1 }).limit(50);
  res.status(200).json(history);
});

// @desc    Get a list of archived recordings from Google Drive
// @route   GET /api/data/recordings
// @access  Private
const getArchivedRecordings = asyncHandler(async (req, res) => {
    try {
        const files = await listUserFiles(req.user.userId);
        res.status(200).json(files);
    } catch (error) {
        res.status(500);
        throw new Error('Could not retrieve recordings from Google Drive.');
    }
});


export {
  queryPipeline,
  getQueryHistory,
  getArchivedRecordings
};