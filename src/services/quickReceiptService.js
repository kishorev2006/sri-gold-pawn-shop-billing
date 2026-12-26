/**
 * Frontend Service for Quick / Immediate Receipts via window.api.quickReceipts
 */

export const quickReceiptService = {
  create: async (payload) => {
    if (!window.api?.quickReceipts?.create) {
      throw new Error('Quick Receipt IPC bridge is not available. Please run inside Electron.');
    }
    const res = await window.api.quickReceipts.create(payload);
    if (!res.success) {
      throw new Error(res.error || 'Failed to create immediate receipt');
    }
    return res.data;
  },

  list: async (filters = {}) => {
    if (!window.api?.quickReceipts?.list) {
      throw new Error('Quick Receipt IPC bridge is not available.');
    }
    const res = await window.api.quickReceipts.list(filters);
    if (!res.success) {
      throw new Error(res.error || 'Failed to list immediate receipts');
    }
    return res.data;
  },

  getById: async (id) => {
    if (!window.api?.quickReceipts?.getById) {
      throw new Error('Quick Receipt IPC bridge is not available.');
    }
    const res = await window.api.quickReceipts.getById(id);
    if (!res.success) {
      throw new Error(res.error || 'Failed to fetch immediate receipt');
    }
    return res.data;
  }
};
