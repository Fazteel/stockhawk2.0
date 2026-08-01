import {
  getTransactionsService,
  getTransactionByIdService,
  createIncomingTransactionService,
  createSaleTransactionService,
  createTransferTransactionService,
  updateTransactionStatusService,
  cancelTransactionService,
  updateTransactionService,
} from '../service/transactionService.js';

export const getTransactions = async (req, res) => {
  try {
    const transactions = await getTransactionsService(req.query);
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil riwayat transaksi.', error: error.message });
  }
};

export const getTransactionById = async (req, res) => {
  try {
    const { id } = req.params;
    const transaction = await getTransactionByIdService(id);
    res.json(transaction);
  } catch (error) {
    res.status(404).json({ message: error.message || 'Transaksi tidak ditemukan.' });
  }
};

export const createIncomingTransaction = async (req, res) => {
  try {
    const result = await createIncomingTransactionService({
      ...req.body,
      userId: req.user.id,
    });
    res.status(201).json({ message: 'Transaksi Barang Masuk berhasil dibuat dengan status Baru.', transaction: result });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal memproses barang masuk.' });
  }
};

export const createSaleTransaction = async (req, res) => {
  try {
    const result = await createSaleTransactionService({
      ...req.body,
      userId: req.user.id,
    });
    res.status(201).json({ message: 'Transaksi Penjualan berhasil dibuat dengan status Baru.', transaction: result });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal memproses penjualan.' });
  }
};

export const createTransferTransaction = async (req, res) => {
  try {
    const result = await createTransferTransactionService({
      ...req.body,
      userId: req.user.id,
    });
    res.status(201).json({ message: 'Permintaan transfer barang berhasil dibuat dengan status Baru.', transaction: result });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal memproses transfer barang.' });
  }
};

export const updateTransactionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { nextStatus, notes } = req.body;
    const result = await updateTransactionStatusService({
      id,
      nextStatus,
      notes,
      userId: req.user.id,
    });
    res.json({
      message: `Status transaksi berhasil diperbarui menjadi '${nextStatus}'.`,
      transaction: result,
    });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal mengubah status transaksi.' });
  }
};

export const cancelTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const result = await cancelTransactionService({
      id,
      reason,
      cancelledByUserId: req.user.id,
    });
    res.json({
      message: `Transaksi ${result.invoiceNumber} berhasil dibatalkan.`,
      transaction: result,
    });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal membatalkan transaksi.' });
  }
};

export const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await updateTransactionService(id, req.body);
    res.json({ message: 'Data transaksi berhasil diperbarui.', transaction: updated });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal mengedit transaksi.' });
  }
};
