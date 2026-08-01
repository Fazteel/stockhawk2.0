import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';

const router = express.Router();

router.get('/', verifyToken, getProducts);
router.get('/:id', verifyToken, getProductById);
router.post('/', verifyToken, requireRole('ADMIN'), createProduct);
router.put('/:id', verifyToken, requireRole('ADMIN'), updateProduct);
router.delete('/:id', verifyToken, requireRole('ADMIN'), deleteProduct);

export default router;
