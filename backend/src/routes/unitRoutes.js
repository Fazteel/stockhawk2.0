import express from 'express';
import { getUnits, createUnit } from '../controllers/unitController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';

const router = express.Router();

router.get('/', verifyToken, getUnits);
router.post('/', verifyToken, requireRole('ADMIN'), createUnit);

export default router;
