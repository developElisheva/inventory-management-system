const crypto = require('crypto');
const productRepository = require('../repositories/productRepository');
const productValidator = require('../validators/productValidator');
const auditLogService = require('./auditLogService');
const { PRODUCT_STATUSES, PRODUCT_STATUS_ORDER } = require('../constants/productStatuses');

function createAppError(message, statusCode, details = []) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.details = details;
  return error;
}

function normalizeProductData(productData) {
  return {
    name: productData.name ? productData.name.trim() : '',
    sku: productData.sku ? productData.sku.trim() : '',
    macAddress: productData.macAddress || '',
    imei: productData.imei || '',
    customerId: productData.customerId || '',
    status: productData.status || PRODUCT_STATUSES.IN_STOCK,
    imageUrl: productData.imageUrl || '',
  };
}

function getChangedBy(isAdmin) {
  return isAdmin ? 'admin' : 'user';
}

async function getAllProducts() {
  return productRepository.getAllProducts();
}

async function getProductById(id) {
  const product = await productRepository.getProductById(id);

  if (!product) {
    throw createAppError('Product not found', 404);
  }

  return product;
}

async function createProduct(productData) {
  const normalizedData = normalizeProductData(productData);
  const validationErrors = productValidator.validateProduct(normalizedData);

  if (validationErrors.length > 0) {
    throw createAppError('Product validation failed', 400, validationErrors);
  }

  const now = new Date().toISOString();

  const newProduct = {
    id: crypto.randomUUID(),
    ...normalizedData,
    createdAt: now,
    updatedAt: now,
  };

  return productRepository.createProduct(newProduct);
}

async function updateProduct(id, productData) {
  const existingProduct = await getProductById(id);

  if (productData.status && productData.status !== existingProduct.status) {
    throw createAppError(
      'Status cannot be changed through product update. Use the status change endpoint instead.',
      400
    );
  }

  const updatedProduct = {
    ...existingProduct,
    name: productData.name !== undefined ? productData.name : existingProduct.name,
    sku: productData.sku !== undefined ? productData.sku : existingProduct.sku,
    macAddress: productData.macAddress !== undefined ? productData.macAddress : existingProduct.macAddress,
    imei: productData.imei !== undefined ? productData.imei : existingProduct.imei,
    customerId: productData.customerId !== undefined ? productData.customerId : existingProduct.customerId,
    imageUrl: productData.imageUrl !== undefined ? productData.imageUrl : existingProduct.imageUrl,
    updatedAt: new Date().toISOString(),
  };

  const normalizedProduct = {
    ...updatedProduct,
    name: updatedProduct.name ? updatedProduct.name.trim() : '',
    sku: updatedProduct.sku ? updatedProduct.sku.trim() : '',
  };

  const validationErrors = productValidator.validateProduct(normalizedProduct);

  if (validationErrors.length > 0) {
    throw createAppError('Product validation failed', 400, validationErrors);
  }

  return productRepository.updateProduct(id, normalizedProduct);
}

async function deleteProduct(id) {
  const deleted = await productRepository.deleteProduct(id);

  if (!deleted) {
    throw createAppError('Product not found', 404);
  }

  return { id, deleted: true };
}

async function changeProductStatus(id, targetStatus, isAdmin = false) {
  const existingProduct = await getProductById(id);

  const updatedProductCandidate = {
    ...existingProduct,
    status: targetStatus,
  };

  const validationErrors = productValidator.validateStatusChange(targetStatus, updatedProductCandidate);

  if (validationErrors.length > 0) {
    throw createAppError('Status change validation failed', 400, validationErrors);
  }

  const currentStatusOrder = PRODUCT_STATUS_ORDER[existingProduct.status];
  const targetStatusOrder = PRODUCT_STATUS_ORDER[targetStatus];

  if (
    existingProduct.status === PRODUCT_STATUSES.DELIVERED &&
    targetStatusOrder < currentStatusOrder &&
    !isAdmin
  ) {
    throw createAppError('Only Admin can move a Delivered product back to a lower status', 403);
  }

  const updatedProduct = {
    ...existingProduct,
    status: targetStatus,
    updatedAt: new Date().toISOString(),
  };

  const savedProduct = await productRepository.updateProduct(id, updatedProduct);

  if (existingProduct.status !== targetStatus) {
    await auditLogService.createStatusChangeLog({
      productId: id,
      fromStatus: existingProduct.status,
      toStatus: targetStatus,
      changedBy: getChangedBy(isAdmin),
    });
  }

  return savedProduct;
}

async function bulkDeleteProducts(ids) {
  const results = [];

  for (const id of ids) {
    try {
      await deleteProduct(id);

      results.push({
        id,
        success: true,
        message: 'Product deleted successfully',
      });
    } catch (error) {
      results.push({
        id,
        success: false,
        error: error.message,
        details: error.details || [],
      });
    }
  }

  return results;
}

async function bulkChangeProductStatus(ids, targetStatus, isAdmin = false) {
  const results = [];

  for (const id of ids) {
    try {
      const product = await changeProductStatus(id, targetStatus, isAdmin);

      results.push({
        id,
        success: true,
        message: 'Product status changed successfully',
        product,
      });
    } catch (error) {
      results.push({
        id,
        success: false,
        error: error.message,
        details: error.details || [],
      });
    }
  }

  return results;
}

async function getProductAuditLog(productId) {
  await getProductById(productId);
  return auditLogService.getAuditLogsByProductId(productId);
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  changeProductStatus,
  bulkDeleteProducts,
  bulkChangeProductStatus,
  getProductAuditLog,
};