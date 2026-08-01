import prisma from '../config/db.js';

export const findCustomersRepo = async ({ search }) => {
  const where = {};
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { phone: { contains: search } },
      { address: { contains: search } },
    ];
  }
  return await prisma.customer.findMany({ where, orderBy: { createdAt: 'desc' } });
};

export const findCustomerByIdRepo = async (id) => {
  return await prisma.customer.findUnique({
    where: { id: parseInt(id) },
    include: {
      transactions: {
        take: 5,
        orderBy: { date: 'desc' },
      },
    },
  });
};

export const createCustomerRepo = async (data) => {
  return await prisma.customer.create({ data });
};

export const updateCustomerRepo = async (id, data) => {
  return await prisma.customer.update({
    where: { id: parseInt(id) },
    data,
  });
};

export const deleteCustomerRepo = async (id) => {
  return await prisma.customer.delete({ where: { id: parseInt(id) } });
};