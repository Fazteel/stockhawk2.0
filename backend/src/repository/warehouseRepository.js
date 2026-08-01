import prisma from '../config/db.js';

export const findWarehousesRepo = async ({ search, isActive }) => {
  const where = {};
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { code: { contains: search } },
    ];
  }
  if (isActive !== undefined && isActive !== '') {
    where.isActive = isActive === 'true';
  }

  return await prisma.warehouse.findMany({
    where,
    include: {
      stocks: {
        include: {
          product: {
            select: { id: true, name: true, sku: true },
          },
        },
      },
      _count: {
        select: {
          sourceTx: true,
          destinationTx: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const findWarehouseByIdRepo = async (id) => {
  return await prisma.warehouse.findUnique({
    where: { id: parseInt(id) },
    include: {
      stocks: {
        include: {
          product: {
            include: { category: true, unit: true },
          },
        },
      },
    },
  });
};

export const findWarehouseByCodeRepo = async (code) => {
  return await prisma.warehouse.findUnique({ where: { code } });
};

export const createWarehouseRepo = async (data) => {
  return await prisma.warehouse.create({ data });
};

export const updateWarehouseRepo = async (id, data) => {
  return await prisma.warehouse.update({
    where: { id: parseInt(id) },
    data,
  });
};

export const deleteWarehouseRepo = async (id) => {
  return await prisma.warehouse.delete({ where: { id: parseInt(id) } });
};

export const getWarehouseStockAndTxCountRepo = async (warehouseId) => {
  const stocks = await prisma.warehouseStock.findMany({
    where: { warehouseId: parseInt(warehouseId) },
  });
  const totalStock = stocks.reduce((acc, curr) => acc + curr.quantity, 0);

  const txCount = await prisma.transaction.count({
    where: {
      OR: [
        { sourceWarehouseId: parseInt(warehouseId) },
        { destinationWarehouseId: parseInt(warehouseId) },
      ],
    },
  });

  return { totalStock, txCount };
};
