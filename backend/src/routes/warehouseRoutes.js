import express from 'express';
import {
  getWarehouses,
  getWarehouseById,
  createWarehouse,
  updateWarehouse,
  toggleWarehouseStatus,
  deleteWarehouse,
} from '../controllers/warehouseController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';

const router = express.Router();

router.get('/', verifyToken, getWarehouses);
router.get('/:id', verifyToken, getWarehouseById);
router.post('/', verifyToken, requireRole('ADMIN'), createWarehouse);
router.put('/:id', verifyToken, requireRole('ADMIN'), updateWarehouse);
router.patch('/:id/toggle-status', verifyToken, requireRole('ADMIN'), toggleWarehouseStatus);
router.delete('/:id', verifyToken, requireRole('ADMIN'), deleteWarehouse);

export default router;
