import { google } from 'googleapis';
import path from 'path';
import { fileURLToPath } from 'url';

// Since you're using ES modules, __dirname is not available directly
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure this path correctly points to your service account key file
const SERVICE_ACCOUNT_KEY_PATH = path.join(__dirname, '../../config/service_account.json');

const auth = new google.auth.GoogleAuth({
    keyFile: SERVICE_ACCOUNT_KEY_PATH,
    scopes: ['https://www.googleapis.com/auth/drive.readonly'],
});

const drive = google.drive({ version: 'v3', auth });

const getUserFolderId = async (userId) => {
    const folderName = `Kairo_${userId}`;
    const res = await drive.files.list({
        q: `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
        fields: 'files(id, name)',
    });

    if (res.data.files.length > 0) {
        return res.data.files[0].id;
    }
    return null; // Folder doesn't exist
};


const listUserFiles = async (userId) => {
    const folderId = await getUserFolderId(userId);
    if (!folderId) {
        console.log(`No Google Drive folder found for user: ${userId}`);
        return [];
    }

    const res = await drive.files.list({
        q: `'${folderId}' in parents and trashed=false`,
        fields: 'files(id, name, createdTime, webViewLink, size)',
        orderBy: 'createdTime desc',
    });

    return res.data.files;
};

export { listUserFiles };