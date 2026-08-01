import express from 'express';
import {
  getTransactions,
  getTransactionById,
  createIncomingTransaction,
  createSaleTransaction,
  createTransferTransaction,
  updateTransaction,
  updateTransactionStatus,
  cancelTransaction,
} from '../controllers/transactionController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', verifyToken, getTransactions);
router.get('/:id', verifyToken, getTransactionById);
router.post('/in', verifyToken, createIncomingTransaction);
router.post('/sale', verifyToken, createSaleTransaction);
router.post('/transfer', verifyToken, createTransferTransaction);
router.put('/:id', verifyToken, updateTransaction);
router.patch('/:id/status', verifyToken, updateTransactionStatus);
router.post('/:id/cancel', verifyToken, cancelTransaction);

export default router;
