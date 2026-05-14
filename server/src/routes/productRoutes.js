const express = require('express');
const productController = require('../controllers/productController');

const router = express.Router();

router.get('/', productController.getAllProducts);
router.get('/:id/audit-log', productController.getProductAuditLog);
router.get('/:id', productController.getProductById);

router.post('/', productController.createProduct);
router.post('/bulk-delete', productController.bulkDeleteProducts);
router.post('/bulk-status', productController.bulkChangeProductStatus);

router.put('/:id', productController.updateProduct);
router.patch('/:id/status', productController.changeProductStatus);

router.delete('/:id', productController.deleteProduct);

module.exports = router;