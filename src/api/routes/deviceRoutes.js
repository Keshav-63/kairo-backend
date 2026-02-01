import express from 'express';
import { sendWifiCredentials } from '../controllers/deviceController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   POST /api/device/configure
// @desc    Send home WiFi credentials to the pendant
console.log('Setting up /api/device/configure route');
router.post('/configure', protect, sendWifiCredentials);

export default router;