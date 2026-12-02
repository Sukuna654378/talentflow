/**
 * Storage Service for TalentFlow
 * Handles file uploads to Local Storage or S3 (placeholder).
 */

const fs = require('fs');
const path = require('path');

const STORAGE_TYPE = process.env.STORAGE_TYPE || 'local';
const UPLOAD_PATH = process.env.UPLOAD_PATH || './uploads';

// Ensure uploads dir exists
if (STORAGE_TYPE === 'local' && !fs.existsSync(UPLOAD_PATH)) {
  fs.mkdirSync(UPLOAD_PATH, { recursive: true });
}

const saveFile = async (fileName, buffer) => {
  if (STORAGE_TYPE === 'local') {
    const filePath = path.join(UPLOAD_PATH, fileName);
    fs.writeFileSync(filePath, buffer);
    return `local://${filePath}`;
  }

  if (STORAGE_TYPE === 's3') {
    // Placeholder for S3 Upload logic
    console.log(`[Storage] S3 Upload would happen here for ${fileName}`);
    return `s3://bucket-name/${fileName}`;
  }

  throw new Error("Invalid Storage Type");
};

const getFileUrl = (fileRef) => {
  if (fileRef.startsWith('local://')) {
    return fileRef.replace('local://', '');
  }
  return fileRef; // Return as is for S3/External
};

module.exports = {
  saveFile,
  getFileUrl
};
