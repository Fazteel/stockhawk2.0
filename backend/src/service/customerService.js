import {
  findCustomersRepo,
  findCustomerByIdRepo,
  createCustomerRepo,
  updateCustomerRepo,
  deleteCustomerRepo,
} from '../repository/customerRepository.js';

export const getCustomersService = async ({ search }) => {
  return await findCustomersRepo({ search });
};

export const getCustomerByIdService = async (id) => {
  const customer = await findCustomerByIdRepo(id);
  if (!customer) {
    throw new Error('Pelanggan tidak ditemukan.');
  }
  return customer;
};

export const createCustomerService = async ({ name, phone, address }) => {
  if (!name) {
    throw new Error('Nama pelanggan wajib diisi.');
  }
  return await createCustomerRepo({
    name,
    phone: phone || null,
    address: address || null,
  });
};

export const updateCustomerService = async (id, { name, phone, address }) => {
  const existing = await findCustomerByIdRepo(id);
  if (!existing) {
    throw new Error('Pelanggan tidak ditemukan.');
  }
  return await updateCustomerRepo(id, {
    name,
    phone: phone || null,
    address: address || null,
  });
};

export const deleteCustomerService = async (id) => {
  const existing = await findCustomerByIdRepo(id);
  if (!existing) {
    throw new Error('Pelanggan tidak ditemukan.');
  }
  return await deleteCustomerRepo(id);
};