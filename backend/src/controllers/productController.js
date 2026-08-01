import {
  getProductsService,
  getProductByIdService,
  createProductService,
  updateProductService,
  deleteProductService,
} from '../service/productService.js';

export const getProducts = async (req, res) => {
  try {
    const { search, categoryId, isActive, warehouseId } = req.query;
    const formattedProducts = await getProductsService({ search, categoryId, isActive, warehouseId });
    res.json(formattedProducts);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data barang.', error: error.message });
  }
};

export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await getProductByIdService(id);
    res.json(product);
  } catch (error) {
    res.status(404).json({ message: error.message || 'Barang tidak ditemukan.' });
  }
};

export const createProduct = async (req, res) => {
  try {
    const product = await createProductService(req.body);
    res.status(201).json({ message: 'Barang berhasil ditambahkan.', product });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal menambahkan barang.' });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await updateProductService(id, req.body);
    res.json({ message: 'Data barang berhasil diperbarui.', product });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal memperbarui barang.' });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await deleteProductService(id);
    res.json({ message: result.message });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal menghapus barang.' });
  }
};
