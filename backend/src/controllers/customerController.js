import {
  getCustomersService,
  getCustomerByIdService,
  createCustomerService,
  updateCustomerService,
  deleteCustomerService,
} from '../service/customerService.js';

export const getCustomers = async (req, res) => {
  try {
    const { search } = req.query;
    const customers = await getCustomersService({ search });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data pelanggan.', error: error.message });
  }
};

export const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;
    const customer = await getCustomerByIdService(id);
    res.json(customer);
  } catch (error) {
    res.status(404).json({ message: error.message || 'Pelanggan tidak ditemukan.' });
  }
};

export const createCustomer = async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const customer = await createCustomerService({ name, phone, address });
    res.status(201).json({ message: 'Pelanggan berhasil ditambahkan.', customer });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal menambahkan pelanggan.' });
  }
};

export const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, address } = req.body;
    const customer = await updateCustomerService(id, { name, phone, address });
    res.json({ message: 'Data pelanggan berhasil diperbarui.', customer });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal memperbarui pelanggan.' });
  }
};

export const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    await deleteCustomerService(id);
    res.json({ message: 'Pelanggan berhasil dihapus.' });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal menghapus pelanggan.' });
  }
};
