import express from 'express';
import {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from '../controllers/customerController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';

const router = express.Router();

router.get('/', verifyToken, getCustomers);
router.get('/:id', verifyToken, getCustomerById);
router.post('/', verifyToken, requireRole('ADMIN'), createCustomer);
router.put('/:id', verifyToken, requireRole('ADMIN'), updateCustomer);
router.delete('/:id', verifyToken, requireRole('ADMIN'), deleteCustomer);

export default router;
