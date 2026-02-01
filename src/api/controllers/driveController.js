import asyncHandler from 'express-async-handler';
import { google } from 'googleapis';
import User from '../../models/userModel.js';

const listFiles = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({ access_token: user.accessToken });

  const drive = google.drive({ version: 'v3', auth: oauth2Client });

  try {
    const response = await drive.files.list({
      pageSize: 10,
      fields: 'nextPageToken, files(id, name)',
    });
    res.json(response.data.files);
  } catch (error) {
    res.status(401);
    throw new Error('Not authorized to access Google Drive');
  }
});

export { listFiles };