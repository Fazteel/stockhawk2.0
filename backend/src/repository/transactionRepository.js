import prisma from '../config/db.js';

export const findTransactionsRepo = async ({ type, status, startDate, endDate, warehouseId, search }) => {
  const where = {};
  if (type) where.type = type;
  if (status) where.status = status;

  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date.gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      where.date.lte = end;
    }
  }

  if (warehouseId) {
    const wId = parseInt(warehouseId);
    where.OR = [{ sourceWarehouseId: wId }, { destinationWarehouseId: wId }];
  }

  if (search) {
    where.OR = [
      { invoiceNumber: { contains: search } },
      { notes: { contains: search } },
      { customer: { name: { contains: search } } },
    ];
  }

  return await prisma.transaction.findMany({
    where,
    include: {
      sourceWarehouse: { select: { id: true, name: true, code: true } },
      destinationWarehouse: { select: { id: true, name: true, code: true } },
      customer: { select: { id: true, name: true, phone: true } },
      user: { select: { id: true, name: true, username: true } },
      cancelledByUser: { select: { id: true, name: true, username: true } },
      items: {
        include: {
          product: {
            include: { unit: true, category: true },
          },
        },
      },
      history: {
        include: {
          user: { select: { id: true, name: true, role: true } },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const findTransactionByIdRepo = async (id) => {
  return await prisma.transaction.findUnique({
    where: { id: parseInt(id) },
    include: {
      sourceWarehouse: true,
      destinationWarehouse: true,
      customer: true,
      user: { select: { id: true, name: true, username: true } },
      cancelledByUser: { select: { id: true, name: true, username: true } },
      items: {
        include: {
          product: {
            include: { unit: true, category: true },
          },
        },
      },
      history: {
        include: {
          user: { select: { id: true, name: true, role: true } },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
  });
};

export const runTransactionTaskRepo = async (callback) => {
  return await prisma.$transaction(callback);
};

export const updateTransactionHeaderRepo = async (id, data) => {
  return await prisma.transaction.update({
    where: { id: parseInt(id) },
    data,
  });
};
