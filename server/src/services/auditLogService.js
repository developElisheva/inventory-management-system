const crypto = require('crypto');
const auditLogRepository = require('../repositories/auditLogRepository');

async function createStatusChangeLog({ productId, fromStatus, toStatus, changedBy }) {
  const auditLog = {
    id: crypto.randomUUID(),
    productId,
    fromStatus,
    toStatus,
    changedBy,
    changedAt: new Date().toISOString(),
  };

  return auditLogRepository.createAuditLog(auditLog);
}

async function getAuditLogsByProductId(productId) {
  return auditLogRepository.getAuditLogsByProductId(productId);
}

module.exports = {
  createStatusChangeLog,
  getAuditLogsByProductId,
};