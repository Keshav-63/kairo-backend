// passport.js

import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User from '../models/userModel.js';
import dotenv from 'dotenv';

dotenv.config();

if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
  throw new Error('Missing required Google OAuth credentials');
}

const verifyCallback = async (accessToken, refreshToken, profile, done) => {
  try {
    let isNewUser = false;
    let user = await User.findOne({ googleId: profile.id });

    // Calculate token expiry (Google access tokens expire in 1 hour)
    const tokenExpiry = new Date(Date.now() + 3600 * 1000);

    if (user) {
      // IMPROVED: Always update access token and expiry
      user.accessToken = accessToken;
      user.tokenExpiry = tokenExpiry;
      
      // SMART: Handle refresh token carefully
      if (refreshToken) {
        // New refresh token provided - update it
        user.refreshToken = refreshToken;
        console.log('✓ Updated refresh token for existing user:', user.email);
      } else {
        // No new refresh token - check if we have an existing one
        if (!user.refreshToken) {
          console.warn(
            `⚠ WARNING: User ${user.email} has no refresh token! ` +
            `User will need to re-authenticate with prompt=consent.`
          );
        } else {
          console.log('✓ Keeping existing refresh token for user:', user.email);
        }
      }

      // Update scopes if available
      if (profile._json.scope) {
        user.scopes = profile._json.scope.split(' ');
      }

      await user.save();
      console.log('✓ Updated tokens for existing user:', user.email);
    } else {
      // New user
      isNewUser = true;

      // CRITICAL: For new users, refresh_token MUST be present
      if (!refreshToken) {
        console.error(
          '❌ CRITICAL: No refresh token received for new user. ' +
          'Ensure accessType=offline and prompt=consent are set correctly.'
        );
        return done(new Error('Failed to receive refresh token from Google'), null);
      }

      user = await User.create({
        googleId: profile.id,
        email: profile.emails[0].value,
        displayName: profile.displayName,
        profilePhoto: profile.photos[0]?.value,
        accessToken,
        refreshToken,
        tokenExpiry,
        scopes: profile._json.scope ? profile._json.scope.split(' ') : [],
      });
      console.log('✓ Created new user with refresh token:', user.email);
    }

    const callbackPayload = {
      id: user.id,
      accessToken,
      userId: user.userId,
      isNewUser,
    };

    return done(null, callbackPayload);
  } catch (error) {
    console.error("❌ Error in Google OAuth Strategy:", error);
    return done(error, null);
  }
};

// --- Strategy for Web Clients ---
passport.use('google-web',
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_WEB_CALLBACK_URL,
      proxy: true,
    },
    verifyCallback
  )
);

// --- Strategy for Mobile Clients ---
passport.use('google-mobile',
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
      proxy: true,
    },
    verifyCallback
  )
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

export default passport;
