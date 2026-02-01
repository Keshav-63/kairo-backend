import asyncHandler from 'express-async-handler';
import User from '../../models/userModel.js';
import Enrollment from '../../models/enrollmentModel.js';
import { enrollVoiceInPipeline } from '../../services/pipelineApiService.js';
import fs from 'fs';

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (user) {
    user.displayName = req.body.displayName || user.displayName;
    user.age = req.body.age || user.age;
    user.gender = req.body.gender || user.gender;
    user.context = req.body.context || user.context;
    // Add profile photo update logic if needed, e.g., with multer and a file upload service

    const updatedUser = await user.save();
    res.json(updatedUser);
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Get all voice enrollments for the logged-in user
// @route   GET /api/users/enrollments
// @access  Private
const getVoiceEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({ userId: req.user.userId });
  res.json(enrollments);
});

// @desc    Enroll a new voice
// @route   POST /api/users/enrollments
// @access  Private
const enrollVoice = asyncHandler(async (req, res) => {
    const { name } = req.body;
    const audioFile = req.file;
    const userId = req.user.userId;

    if (!name || !audioFile) {
        res.status(400);
        throw new Error('Please provide a name and an audio file.');
    }

    try {
        const response = await enrollVoiceInPipeline(name, audioFile.path, userId);
        
        // The python pipeline handles saving to MongoDB, so we just confirm it worked.
        if (response.status === 'enrolled') {
            res.status(201).json({ message: `Voice for ${name} enrolled successfully.` });
        } else {
            res.status(500);
            throw new Error('Failed to enroll voice in the pipeline.');
        }
    } catch (error) {
        res.status(error.response?.status || 500);
        throw new Error(error.response?.data?.detail || 'An error occurred during voice enrollment.');
    } finally {
        // Clean up the temporary file
        fs.unlinkSync(audioFile.path);
    }
});


export {
  updateUserProfile,
  getVoiceEnrollments,
  enrollVoice
};