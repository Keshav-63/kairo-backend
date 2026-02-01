import express from 'express';
import {
  updateUserProfile,
  getVoiceEnrollments,
  enrollVoice
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import multer from 'multer';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

// @route   PUT /api/users/profile
// @desc    Update user profile
router.route('/profile').put(protect, updateUserProfile);

// @route   GET /api/users/enrollments
// @desc    Get user's voice enrollments
router.route('/enrollments').get(protect, getVoiceEnrollments);

// @route   POST /api/users/enrollments
// @desc    Enroll a new voice
router.route('/enrollments').post(protect, upload.single('audio'), enrollVoice);

export default router;