const upload = require('../config/multer');
const multer = require('multer');

const uploadSingleImage = (fieldName = 'image') => {
  return (req, res, next) => {
    upload.single(fieldName)(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'Ukuran file terlalu besar. Maksimal 2 MB.',
          });
        }
        return res.status(400).json({
          success: false,
          message: err.message,
        });
      } else if (err) {
        return res.status(err.statusCode || 400).json({
          success: false,
          message: err.message,
        });
      }
      next();
    });
  };
};

module.exports = uploadSingleImage;
