import {
  findProductsRepo,
  findProductByIdRepo,
  findProductBySkuRepo,
  createProductRepo,
  updateProductRepo,
  deleteProductRepo,
  getProductTxCountRepo,
} from '../repository/productRepository.js';

export const getProductsService = async ({ search, categoryId, isActive, warehouseId }) => {
  const products = await findProductsRepo({ search, categoryId, isActive });

  return products.map((p) => {
    const totalStock = p.stocks.reduce((acc, curr) => acc + curr.quantity, 0);
    let selectedWarehouseStock = totalStock;
    if (warehouseId) {
      const targetStock = p.stocks.find((s) => s.warehouseId === parseInt(warehouseId));
      selectedWarehouseStock = targetStock ? targetStock.quantity : 0;
    }

    return {
      ...p,
      totalStock,
      selectedWarehouseStock,
    };
  });
};

export const getProductByIdService = async (id) => {
  const product = await findProductByIdRepo(id);
  if (!product) {
    throw new Error('Barang tidak ditemukan.');
  }

  const totalStock = product.stocks.reduce((acc, curr) => acc + curr.quantity, 0);
  return { ...product, totalStock };
};

export const createProductService = async ({
  sku,
  name,
  categoryId,
  unitId,
  costPrice,
  sellingPrice,
  minStock,
  isActive,
}) => {
  if (!sku || !name || !categoryId || !unitId) {
    throw new Error('SKU, Nama, Kategori, dan Satuan wajib diisi.');
  }

  const existingSku = await findProductBySkuRepo(sku);
  if (existingSku) {
    throw new Error(`SKU '${sku}' sudah digunakan.`);
  }

  return await createProductRepo({
    sku,
    name,
    categoryId: parseInt(categoryId),
    unitId: parseInt(unitId),
    costPrice: parseFloat(costPrice) || 0,
    sellingPrice: parseFloat(sellingPrice) || 0,
    minStock: parseInt(minStock) || 5,
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });
};

export const updateProductService = async (
  id,
  { sku, name, categoryId, unitId, costPrice, sellingPrice, minStock, isActive }
) => {
  const existingProduct = await findProductByIdRepo(id);
  if (!existingProduct) {
    throw new Error('Barang tidak ditemukan.');
  }

  if (sku && sku !== existingProduct.sku) {
    const checkSku = await findProductBySkuRepo(sku);
    if (checkSku) {
      throw new Error(`SKU '${sku}' sudah digunakan oleh barang lain.`);
    }
  }

  return await updateProductRepo(id, {
    sku: sku || existingProduct.sku,
    name: name || existingProduct.name,
    categoryId: categoryId ? parseInt(categoryId) : existingProduct.categoryId,
    unitId: unitId ? parseInt(unitId) : existingProduct.unitId,
    costPrice: costPrice !== undefined ? parseFloat(costPrice) : existingProduct.costPrice,
    sellingPrice: sellingPrice !== undefined ? parseFloat(sellingPrice) : existingProduct.sellingPrice,
    minStock: minStock !== undefined ? parseInt(minStock) : existingProduct.minStock,
    isActive: isActive !== undefined ? Boolean(isActive) : existingProduct.isActive,
  });
};

export const deleteProductService = async (id) => {
  const txCount = await getProductTxCountRepo(id);

  if (txCount > 0) {
    await updateProductRepo(id, { isActive: false });
    return {
      softDeleted: true,
      message: 'Barang tidak dapat dihapus permanen karena memiliki riwayat transaksi. Status diubah menjadi Non-Aktif.',
    };
  }

  await deleteProductRepo(id);
  return { softDeleted: false, message: 'Barang berhasil dihapus.' };
};
