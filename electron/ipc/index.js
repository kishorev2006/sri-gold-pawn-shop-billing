const { registerDatabaseIpcHandlers } = require('./databaseHandler');
const { registerCustomerIpcHandlers } = require('./customerHandler');
const { registerLoanIpcHandlers } = require('./loanHandler');
const { registerPaymentIpcHandlers } = require('./paymentHandler');
const { registerReportIpcHandlers } = require('./reportHandler');
const { registerSettingIpcHandlers } = require('./settingHandler');
const { registerQuickReceiptIpcHandlers } = require('./quickReceiptHandler');

function registerIpcHandlers() {
  registerDatabaseIpcHandlers();
  registerCustomerIpcHandlers();
  registerLoanIpcHandlers();
  registerPaymentIpcHandlers();
  registerQuickReceiptIpcHandlers();
  registerReportIpcHandlers();
  registerSettingIpcHandlers();
}

module.exports = {
  registerIpcHandlers
};

