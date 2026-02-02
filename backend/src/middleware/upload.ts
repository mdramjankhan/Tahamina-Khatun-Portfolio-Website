// import multer from 'multer';
// import path from 'path';

// // Store files in memory to upload to Cloudinary directly from buffer
// const storage = multer.memoryStorage();

// const upload = multer({
//   storage,
//   fileFilter: function (req: any, file: any, cb: any) {
//     const filetypes = /jpeg|jpg|png|webp|pdf/;
//     const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
//     const mimetype = filetypes.test(file.mimetype) || file.mimetype === 'application/pdf';

//     if (mimetype && extname) {
//       return cb(null, true);
//     } else {
//       cb(new Error('Images or PDFs only!'));
//     }
//   },
// });

// export default upload;

// src/middleware/upload.ts
import multer from 'multer';
import path from 'path';
import type { Request } from 'express';

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    // Limit file size to 10MB to prevent server crashes/timeouts
    fileSize: 10 * 1024 * 1024, 
  },
  fileFilter: function (req: Request, file, cb) {
    const filetypes = /jpeg|jpg|png|webp|pdf/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype) || file.mimetype === 'application/pdf';

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images (jpeg, jpg, png, webp) and PDFs are allowed!'));
    }
  },
});

export default upload;