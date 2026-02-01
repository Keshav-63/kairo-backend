import express from 'express';
import { listEvents } from '../controllers/calendarController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/events', protect, listEvents);

export default router;