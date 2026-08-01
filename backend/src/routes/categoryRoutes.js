import express from 'express';
import { getCategories, createCategory } from '../controllers/categoryController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';

const router = express.Router();

router.get('/', verifyToken, getCategories);
router.post('/', verifyToken, requireRole('ADMIN'), createCategory);

export default router;
