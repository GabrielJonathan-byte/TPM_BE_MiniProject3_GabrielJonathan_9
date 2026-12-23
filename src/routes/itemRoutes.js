const express = require('express');
const router = express.Router();
const {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
} = require('../controllers/itemController');
const authMiddleware = require('../middlewares/authMiddleware');
const uploadSingleImage = require('../middlewares/upload');

router.get('/', getAllItems);
router.get('/:id', getItemById);
router.post('/', authMiddleware, uploadSingleImage('image'), createItem);
router.put('/:id', authMiddleware, uploadSingleImage('image'), updateItem);
router.delete('/:id', authMiddleware, deleteItem);

module.exports = router;
