const { PRODUCT_STATUSES, PRODUCT_STATUS_ORDER } = require('../constants/productStatuses');

function validateProduct(productData) {
  const errors = [];

  if (!productData.name || !productData.name.trim()) {
    errors.push('Product name is required');
  }

  if (!productData.sku || !productData.sku.trim()) {
    errors.push('SKU is required');
  }

  if (productData.macAddress && !isValidMacAddress(productData.macAddress)) {
    errors.push('MAC address format is invalid');
  }

  if (productData.imei && !isValidImei(productData.imei)) {
    errors.push('IMEI must contain exactly 15 digits');
  }

  if (!productData.status || !isValidStatus(productData.status)) {
    errors.push('Product status is invalid');
    return errors;
  }

  errors.push(...validateStatusRequirements(productData.status, productData));

  return errors;
}

function validateStatusChange(targetStatus, productData) {
  const errors = [];

  if (!isValidStatus(targetStatus)) {
    errors.push('Target status is invalid');
    return errors;
  }

  errors.push(...validateStatusRequirements(targetStatus, productData));

  return errors;
}

function validateStatusRequirements(status, productData) {
  const errors = [];
  const statusOrder = PRODUCT_STATUS_ORDER[status];

  if (statusOrder >= 2 && !productData.customerId) {
    errors.push('customerId is required for Assigned to Customer status or higher');
  }

  if (statusOrder >= 4 && !productData.imageUrl) {
    errors.push('imageUrl is required for Ready for Delivery status or higher');
  }

  return errors;
}

function isValidMacAddress(macAddress) {
  const macRegex = /^([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$/;
  return macRegex.test(macAddress);
}

function isValidImei(imei) {
  const imeiRegex = /^\d{15}$/;
  return imeiRegex.test(imei);
}

function isValidStatus(status) {
  return Object.values(PRODUCT_STATUSES).includes(status);
}

module.exports = {
  validateProduct,
  validateStatusChange,
  validateStatusRequirements,
  isValidStatus,
};