// backend/middleware/upload.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure where and how the files are saved
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Decide the folder based on what the frontend is sending
        let uploadPath = path.join(__dirname, '../../uploads/user-files/');
        
        if (file.fieldname === 'receipt') {
            uploadPath = path.join(__dirname, '../../uploads/receipts/');
        }

        // Ensure the folder exists (creates it if you forgot to!)
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }

        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        // Create a unique filename: receipt-1691234567.jpg
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// Initialize Multer
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit to stop huge files from crashing your server
});

module.exports = upload;