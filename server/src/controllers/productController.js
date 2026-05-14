const productService = require('../services/productService');

function sendErrorResponse(res, error) {
  res.status(error.statusCode || 500).json({
    message: error.message || 'Internal server error',
    details: error.details || [],
  });
}

function isAdminRequest(req) {
  return req.headers['x-admin'] === 'true';
}

async function getAllProducts(req, res) {
  try {
    const products = await productService.getAllProducts();
    res.json(products);
  } catch (error) {
    sendErrorResponse(res, error);
  }
}

async function getProductById(req, res) {
  try {
    const product = await productService.getProductById(req.params.id);
    res.json(product);
  } catch (error) {
    sendErrorResponse(res, error);
  }
}

async function createProduct(req, res) {
  try {
    const product = await productService.createProduct(req.body);
    res.status(201).json(product);
  } catch (error) {
    sendErrorResponse(res, error);
  }
}

async function updateProduct(req, res) {
  try {
    const product = await productService.updateProduct(req.params.id, req.body);
    res.json(product);
  } catch (error) {
    sendErrorResponse(res, error);
  }
}

async function deleteProduct(req, res) {
  try {
    const result = await productService.deleteProduct(req.params.id);
    res.json(result);
  } catch (error) {
    sendErrorResponse(res, error);
  }
}

async function changeProductStatus(req, res) {
  try {
    const product = await productService.changeProductStatus(
      req.params.id,
      req.body.status,
      isAdminRequest(req)
    );

    res.json(product);
  } catch (error) {
    sendErrorResponse(res, error);
  }
}

async function bulkDeleteProducts(req, res) {
  try {
    const results = await productService.bulkDeleteProducts(req.body.ids || []);
    res.json({ results });
  } catch (error) {
    sendErrorResponse(res, error);
  }
}

async function bulkChangeProductStatus(req, res) {
  try {
    const results = await productService.bulkChangeProductStatus(
      req.body.ids || [],
      req.body.status,
      isAdminRequest(req)
    );

    res.json({ results });
  } catch (error) {
    sendErrorResponse(res, error);
  }
}

async function getProductAuditLog(req, res) {
  try {
    const auditLog = await productService.getProductAuditLog(req.params.id);
    res.json(auditLog);
  } catch (error) {
    sendErrorResponse(res, error);
  }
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