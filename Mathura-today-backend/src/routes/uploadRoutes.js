const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const express = require('express');
const multer = require('multer');
const { authenticate, authorize } = require('../middleware/auth');

// Mount a persistent volume here, or files are lost on every redeploy
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp',
  'video/mp4': '.mp4', 'video/webm': '.webm', 'video/3gpp': '.3gp' };

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    // Random name: never trust the phone's file name
    filename: (_req, file, cb) => cb(null, crypto.randomUUID() + TYPES[file.mimetype]),
  }),
  limits: { fileSize: 50 * 1024 * 1024, files: 6 }, // 50 MB each
  // Caveat: checks the declared type only, not the file's actual bytes
  fileFilter: (_req, file, cb) => cb(null, Boolean(TYPES[file.mimetype])),
}).array('files', 6);

const router = express.Router();
router.post('/', authenticate, authorize('reporter', 'editor', 'super_admin'), (req, res) => {
  upload(req, res, (error) => {
    if (error) return res.status(400).json({ error: { message: error.message } });
    const base = process.env.PUBLIC_API_URL || `${req.protocol}://${req.get('host')}`;
    return res.status(201).json({
      files: (req.files || []).map((f) => ({ url: `${base}/uploads/${f.filename}`, type: f.mimetype })),
    });
  });
});

module.exports = { router, UPLOAD_DIR };
