// authRoutes.js

import express from 'express';
import passport from 'passport';
import { getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import User from '../../models/userModel.js';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

// --- Web Client OAuth Routes ---
router.get('/web/google', async (req, res, next) => {
  // SMART: Check if this is a re-auth request
  const forceConsent = req.query.force_consent === 'true';
  
  const authOptions = {
    scope: [
      'profile',
      'email',
      'https://www.googleapis.com/auth/drive.readonly',
      'https://www.googleapis.com/auth/drive.file',
      'https://www.googleapis.com/auth/calendar.readonly',
      'https://www.googleapis.com/auth/calendar.events',
    ],
    accessType: 'offline',
    // SMART: Only force consent when explicitly requested or for new users
    prompt: forceConsent ? 'consent' : 'select_account',
  };
  
  passport.authenticate('google-web', authOptions)(req, res, next);
});

router.get(
  '/web/google/callback',
  passport.authenticate('google-web', {
    failureRedirect: `${process.env.CLIENT_URL}/auth?error=true`,
    session: true,
  }),
  (req, res) => {
    console.log('Web authentication successful, redirecting...');
    res.redirect(process.env.CLIENT_URL);
  }
);

// --- Mobile App OAuth Routes ---
router.get('/google', async (req, res, next) => {
  // SMART: Check if user exists and has valid refresh token
  const userId = req.query.user_id;
  let promptType = 'select_account';  // Default: just show account picker
  
  if (userId) {
    try {
      const user = await User.findOne({ userId: userId });
      
      // Force consent if user exists but has no refresh token
      if (user && !user.refreshToken) {
        console.log(`User ${userId} missing refresh token. Forcing consent.`);
        promptType = 'consent';
      }
    } catch (error) {
      console.error('Error checking user refresh token:', error);
    }
  }
  
  const authOptions = {
    scope: [
      'profile',
      'email',
      'https://www.googleapis.com/auth/drive.readonly',
      'https://www.googleapis.com/auth/drive.file',
      'https://www.googleapis.com/auth/calendar.readonly',
      'https://www.googleapis.com/auth/calendar.events',
    ],
    accessType: 'offline',
    prompt: promptType,  // SMART: Conditional prompt
  };
  
  passport.authenticate('google-mobile', authOptions)(req, res, next);
});

router.get(
  '/google/callback',
  passport.authenticate('google-mobile', {
    failureRedirect: 'kairo://auth-success?error=true',
    session: false,
  }),
  (req, res) => {
    if (req.user && req.user.accessToken) {
      const { accessToken, userId, isNewUser } = req.user;
      console.log('Mobile auth success:', userId, isNewUser);
      res.redirect(`kairo://auth-success?token=${accessToken}&userId=${userId}&isNewUser=${isNewUser}`);
    } else {
      res.redirect(`kairo://auth-success?error=true`);
    }
  }
);

// NEW: Route to check if re-authentication is needed
router.get('/check-token-status', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    const needsReauth = !user.refreshToken || 
    (user.tokenExpiry && new Date() > user.tokenExpiry);
    
    res.json({
      needsReauth,
      hasRefreshToken: !!user.refreshToken,
      tokenExpiry: user.tokenExpiry
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to check token status' });
  }
});

// NEW: Route to force re-authentication when refresh token is missing
router.get('/reauth', protect, (req, res) => {
  // Redirect to OAuth with force_consent flag
  res.redirect('/api/auth/web/google?force_consent=true');
});

// Route to get the currently authenticated user's profile
router.get('/me', protect, getMe);

router.post('/logout', (req, res, next) => {
  req.logout((err) => {
    console.log('Logging out...');
    if (err) { return next(err); }
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: 'Could not log out, please try again.' });
      }
      res.clearCookie('connect.sid');
      res.status(200).json({ message: 'Logged out successfully' });
    });
  });
});

export default router;
