const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  addStock: (stock) => ipcRenderer.invoke('stock:add', stock),
  updateStock: (id, stock) => ipcRenderer.invoke('stock:update', id, stock),
  deleteStock: (id) => ipcRenderer.invoke('stock:delete', id),
  searchStock: (criteria) => ipcRenderer.invoke('stock:search', criteria)
});
