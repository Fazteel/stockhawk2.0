import { generateInvoiceNumber } from '../utils/invoiceGenerator.js';
import {
  findTransactionsRepo,
  findTransactionByIdRepo,
  runTransactionTaskRepo,
  updateTransactionHeaderRepo,
} from '../repository/transactionRepository.js';

export const getTransactionsService = async (query) => {
  return await findTransactionsRepo(query);
};

export const getTransactionByIdService = async (id) => {
  const transaction = await findTransactionByIdRepo(id);
  if (!transaction) {
    throw new Error('Transaksi tidak ditemukan.');
  }
  return transaction;
};

export const createIncomingTransactionService = async ({ destinationWarehouseId, date, notes, items, userId }) => {
  if (!destinationWarehouseId || !items || !Array.isArray(items) || items.length === 0) {
    throw new Error('Gudang Tujuan dan item barang (minimal 1) wajib diisi.');
  }

  return await runTransactionTaskRepo(async (tx) => {
    let totalAmount = 0;
    const itemsToCreate = [];

    for (const item of items) {
      const { productId, quantity, price } = item;
      const q = parseInt(quantity);
      const p = parseFloat(price);

      if (!productId || q <= 0 || p < 0) {
        throw new Error('Data barang, kuantitas (> 0), dan harga pada item tidak valid.');
      }

      const subtotal = q * p;
      totalAmount += subtotal;

      itemsToCreate.push({
        productId: parseInt(productId),
        quantity: q,
        price: p,
        subtotal,
      });
    }

    const invoiceNumber = generateInvoiceNumber('IN');

    return await tx.transaction.create({
      data: {
        invoiceNumber,
        type: 'IN',
        status: 'PENDING',
        date: date ? new Date(date) : new Date(),
        destinationWarehouseId: parseInt(destinationWarehouseId),
        userId,
        notes: notes || null,
        totalAmount,
        items: { create: itemsToCreate },
        history: {
          create: {
            fromStatus: null,
            toStatus: 'PENDING',
            notes: 'Transaksi Barang Masuk Baru Dibuat',
            userId,
          },
        },
      },
      include: {
        destinationWarehouse: true,
        items: { include: { product: true } },
        history: true,
      },
    });
  });
};

export const createSaleTransactionService = async ({ sourceWarehouseId, customerId, date, notes, items, userId, saleType }) => {
  if (!sourceWarehouseId || !items || !Array.isArray(items) || items.length === 0) {
    throw new Error('Gudang Asal dan item barang (minimal 1) wajib diisi.');
  }

  const resolvedSaleType = saleType === 'DELIVERY' ? 'DELIVERY' : 'DIRECT';

  return await runTransactionTaskRepo(async (tx) => {
    let totalAmount = 0;
    const itemsToCreate = [];

    for (const item of items) {
      const { productId, quantity, price } = item;
      const q = parseInt(quantity);
      const p = parseFloat(price);

      if (!productId || q <= 0 || p < 0) {
        throw new Error('Data barang, kuantitas (> 0), dan harga pada item tidak valid.');
      }

      const currentStock = await tx.warehouseStock.findUnique({
        where: {
          warehouseId_productId: {
            warehouseId: parseInt(sourceWarehouseId),
            productId: parseInt(productId),
          },
        },
      });

      const availableQty = currentStock ? currentStock.quantity : 0;
      if (availableQty < q) {
        const product = await tx.product.findUnique({ where: { id: parseInt(productId) } });
        const pName = product ? product.name : `ID ${productId}`;
        throw new Error(`Stok barang '${pName}' tidak mencukupi di gudang asal. Tersedia: ${availableQty}, Diminta: ${q}.`);
      }

      const subtotal = q * p;
      totalAmount += subtotal;

      itemsToCreate.push({
        productId: parseInt(productId),
        quantity: q,
        price: p,
        subtotal,
      });
    }

    const invoiceNumber = generateInvoiceNumber('SALE');

    return await tx.transaction.create({
      data: {
        invoiceNumber,
        type: 'SALE',
        saleType: resolvedSaleType,
        status: 'PENDING',
        date: date ? new Date(date) : new Date(),
        sourceWarehouseId: parseInt(sourceWarehouseId),
        customerId: customerId ? parseInt(customerId) : null,
        userId,
        notes: notes || null,
        totalAmount,
        items: { create: itemsToCreate },
        history: {
          create: {
            fromStatus: null,
            toStatus: 'PENDING',
            notes: `Pesanan Penjualan ${resolvedSaleType === 'DELIVERY' ? 'Delivery' : 'Langsung'} Baru Dibuat`,
            userId,
          },
        },
      },
      include: {
        sourceWarehouse: true,
        customer: true,
        items: { include: { product: true } },
        history: true,
      },
    });
  });
};

export const createTransferTransactionService = async ({ sourceWarehouseId, destinationWarehouseId, date, notes, items, userId }) => {
  if (!sourceWarehouseId || !destinationWarehouseId) {
    throw new Error('Gudang Asal dan Gudang Tujuan wajib diisi.');
  }

  if (parseInt(sourceWarehouseId) === parseInt(destinationWarehouseId)) {
    throw new Error('Gudang Asal dan Gudang Tujuan tidak boleh sama.');
  }

  if (!items || !Array.isArray(items) || items.length === 0) {
    throw new Error('Minimal 1 item barang harus dipilih untuk transfer.');
  }

  return await runTransactionTaskRepo(async (tx) => {
    let totalAmount = 0;
    const itemsToCreate = [];

    for (const item of items) {
      const { productId, quantity } = item;
      const q = parseInt(quantity);

      if (!productId || q <= 0) {
        throw new Error('Barang dan kuantitas (> 0) tidak valid.');
      }

      const product = await tx.product.findUnique({ where: { id: parseInt(productId) } });
      if (!product) throw new Error(`Barang ID ${productId} tidak ditemukan.`);

      const pPrice = parseFloat(product.costPrice);
      const subtotal = q * pPrice;
      totalAmount += subtotal;

      const sourceStock = await tx.warehouseStock.findUnique({
        where: {
          warehouseId_productId: {
            warehouseId: parseInt(sourceWarehouseId),
            productId: parseInt(productId),
          },
        },
      });

      const availableQty = sourceStock ? sourceStock.quantity : 0;
      if (availableQty < q) {
        throw new Error(`Stok barang '${product.name}' di Gudang Asal tidak mencukupi. Tersedia: ${availableQty}, Diminta: ${q}.`);
      }

      itemsToCreate.push({
        productId: parseInt(productId),
        quantity: q,
        price: pPrice,
        subtotal,
      });
    }

    const invoiceNumber = generateInvoiceNumber('TRF');

    return await tx.transaction.create({
      data: {
        invoiceNumber,
        type: 'TRANSFER',
        status: 'PENDING',
        date: date ? new Date(date) : new Date(),
        sourceWarehouseId: parseInt(sourceWarehouseId),
        destinationWarehouseId: parseInt(destinationWarehouseId),
        userId,
        notes: notes || null,
        totalAmount,
        items: { create: itemsToCreate },
        history: {
          create: {
            fromStatus: null,
            toStatus: 'PENDING',
            notes: 'Draft Transfer Gudang Baru Dibuat',
            userId,
          },
        },
      },
      include: {
        sourceWarehouse: true,
        destinationWarehouse: true,
        items: { include: { product: true } },
        history: true,
      },
    });
  });
};

export const updateTransactionStatusService = async ({ id, nextStatus, notes, userId }) => {
  const validStatuses = ['PROCESSING', 'SHIPPED', 'RECEIVED', 'COMPLETED'];
  if (!validStatuses.includes(nextStatus)) {
    throw new Error('Status tujuan tidak valid.');
  }

  const txId = parseInt(id);
  const currentTx = await findTransactionByIdRepo(txId);

  if (!currentTx) {
    throw new Error('Transaksi tidak ditemukan.');
  }

  if (currentTx.status === 'CANCELLED') {
    throw new Error('Transaksi yang sudah dibatalkan tidak dapat diubah statusnya.');
  }

  if (currentTx.status === 'COMPLETED') {
    throw new Error('Transaksi ini sudah selesai sepenuhnya.');
  }

  // Dynamic flow per transaction type & saleType
  const getValidFlows = (type, saleType) => {
    if (type === 'IN') {
      return { PENDING: ['PROCESSING'], PROCESSING: ['COMPLETED'] };
    }
    if (type === 'SALE') {
      if (saleType === 'DELIVERY') {
        return { PENDING: ['PROCESSING'], PROCESSING: ['SHIPPED'], SHIPPED: ['COMPLETED'] };
      }
      // DIRECT
      return { PENDING: ['PROCESSING'], PROCESSING: ['COMPLETED'] };
    }
    if (type === 'TRANSFER') {
      return { PENDING: ['PROCESSING'], PROCESSING: ['SHIPPED'], SHIPPED: ['RECEIVED'], RECEIVED: ['COMPLETED'] };
    }
    return {};
  };

  const validFlows = getValidFlows(currentTx.type, currentTx.saleType);
  const allowedNext = validFlows[currentTx.status] || [];
  if (!allowedNext.includes(nextStatus)) {
    throw new Error(`Perubahan status dari '${currentTx.status}' ke '${nextStatus}' tidak diizinkan sesuai alur transaksi ini.`);
  }

  return await runTransactionTaskRepo(async (tx) => {
    if (nextStatus === 'PROCESSING') {
      if (currentTx.type === 'SALE' || currentTx.type === 'TRANSFER') {
        for (const item of currentTx.items) {
          const stock = await tx.warehouseStock.findUnique({
            where: {
              warehouseId_productId: {
                warehouseId: currentTx.sourceWarehouseId,
                productId: item.productId,
              },
            },
          });

          const avail = stock ? stock.quantity : 0;
          if (avail < item.quantity) {
            throw new Error(`Stok barang '${item.product.name}' tidak mencukupi di gudang asal. Tersedia: ${avail}, Diminta: ${item.quantity}.`);
          }

          await tx.warehouseStock.update({
            where: {
              warehouseId_productId: {
                warehouseId: currentTx.sourceWarehouseId,
                productId: item.productId,
              },
            },
            data: {
              quantity: { decrement: item.quantity },
            },
          });
        }
      }
    }

    if (nextStatus === 'COMPLETED') {
      // Barang Masuk: stok masuk ke gudang tujuan saat COMPLETED
      if (currentTx.type === 'IN') {
        const destWarehouseId = currentTx.destinationWarehouseId;
        for (const item of currentTx.items) {
          await tx.warehouseStock.upsert({
            where: {
              warehouseId_productId: {
                warehouseId: destWarehouseId,
                productId: item.productId,
              },
            },
            update: { quantity: { increment: item.quantity } },
            create: {
              warehouseId: destWarehouseId,
              productId: item.productId,
              quantity: item.quantity,
            },
          });
        }
      }
      // Transfer: stok masuk ke gudang tujuan sudah dilakukan saat RECEIVED
    }

    // Transfer: stok masuk ke gudang tujuan saat RECEIVED
    if (nextStatus === 'RECEIVED' && currentTx.type === 'TRANSFER') {
      const destWarehouseId = currentTx.destinationWarehouseId;
      for (const item of currentTx.items) {
        await tx.warehouseStock.upsert({
          where: {
            warehouseId_productId: {
              warehouseId: destWarehouseId,
              productId: item.productId,
            },
          },
          update: { quantity: { increment: item.quantity } },
          create: {
            warehouseId: destWarehouseId,
            productId: item.productId,
            quantity: item.quantity,
          },
        });
      }
    }

    const updated = await tx.transaction.update({
      where: { id: txId },
      data: { status: nextStatus },
    });

    await tx.transactionHistory.create({
      data: {
        transactionId: txId,
        fromStatus: currentTx.status,
        toStatus: nextStatus,
        notes: notes || `Status diubah menjadi ${nextStatus}`,
        userId,
      },
    });

    return updated;
  });
};

export const cancelTransactionService = async ({ id, reason, cancelledByUserId }) => {
  if (!reason) {
    throw new Error('Alasan pembatalan wajib diisi.');
  }

  const txId = parseInt(id);
  const txToCancel = await findTransactionByIdRepo(txId);

  if (!txToCancel) {
    throw new Error('Transaksi tidak ditemukan.');
  }

  if (txToCancel.status === 'CANCELLED') {
    throw new Error('Transaksi ini sudah dibatalkan sebelumnya.');
  }

  if (txToCancel.status === 'SHIPPED' || txToCancel.status === 'COMPLETED') {
    throw new Error(
      `Transaksi dengan status '${txToCancel.status === 'SHIPPED' ? 'Di Kirim' : 'Selesai'}' tidak dapat dibatalkan. Pembatalan hanya dapat dilakukan pada tahap Baru atau Di Proses.`
    );
  }

  return await runTransactionTaskRepo(async (tx) => {
    if (txToCancel.status === 'PROCESSING') {
      if (txToCancel.type === 'SALE' || txToCancel.type === 'TRANSFER') {
        for (const item of txToCancel.items) {
          await tx.warehouseStock.upsert({
            where: {
              warehouseId_productId: {
                warehouseId: txToCancel.sourceWarehouseId,
                productId: item.productId,
              },
            },
            update: {
              quantity: { increment: item.quantity },
            },
            create: {
              warehouseId: txToCancel.sourceWarehouseId,
              productId: item.productId,
              quantity: item.quantity,
            },
          });
        }
      }
    }

    const cancelled = await tx.transaction.update({
      where: { id: txId },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        cancelledReason: reason,
        cancelledByUserId,
      },
      include: {
        cancelledByUser: { select: { id: true, name: true, username: true } },
        items: true,
      },
    });

    await tx.transactionHistory.create({
      data: {
        transactionId: txId,
        fromStatus: txToCancel.status,
        toStatus: 'CANCELLED',
        notes: `Dibatalkan: ${reason}`,
        userId: cancelledByUserId,
      },
    });

    return cancelled;
  });
};

export const updateTransactionService = async (id, { notes, date, customerId }) => {
  const txId = parseInt(id);
  const existing = await findTransactionByIdRepo(txId);
  if (!existing) {
    throw new Error('Transaksi tidak ditemukan.');
  }

  if (existing.status !== 'PENDING') {
    throw new Error('Hanya transaksi berstatus Baru (PENDING) yang dapat diedit.');
  }

  return await updateTransactionHeaderRepo(txId, {
    notes: notes !== undefined ? notes : existing.notes,
    date: date ? new Date(date) : existing.date,
    customerId: customerId ? parseInt(customerId) : existing.customerId,
  });
};
