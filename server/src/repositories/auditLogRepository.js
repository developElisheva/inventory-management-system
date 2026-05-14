const fs = require('fs/promises');
const path = require('path');

const auditLogFilePath = path.join(__dirname, '../data/audit-log.json');

async function getAllAuditLogs() {
  const fileContent = await fs.readFile(auditLogFilePath, 'utf-8');
  return JSON.parse(fileContent);
}

async function getAuditLogsByProductId(productId) {
  const auditLogs = await getAllAuditLogs();
  return auditLogs.filter((log) => log.productId === productId);
}

async function saveAllAuditLogs(auditLogs) {
  await fs.writeFile(auditLogFilePath, JSON.stringify(auditLogs, null, 2));
}

async function createAuditLog(auditLog) {
  const auditLogs = await getAllAuditLogs();
  auditLogs.push(auditLog);
  await saveAllAuditLogs(auditLogs);
  return auditLog;
}

module.exports = {
  getAllAuditLogs,
  getAuditLogsByProductId,
  saveAllAuditLogs,
  createAuditLog,
};