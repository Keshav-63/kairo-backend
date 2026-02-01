import express from 'express';
import { listFiles } from '../controllers/driveController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/files', protect, listFiles);

export default router;