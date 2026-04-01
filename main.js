const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

// =======================
// JSON DATABASE YÖNETİMİ
// =======================
const dataFilePath = path.join(__dirname, 'stock_data.json');
let stockList = {};

// Uygulama açılırken mevcut JSON verisini belleğe yükle
if (fs.existsSync(dataFilePath)) {
  try {
    const rawData = fs.readFileSync(dataFilePath, 'utf8');
    stockList = JSON.parse(rawData);
  } catch (err) {
    console.error('JSON veri okunurken hata oluştu:', err);
  }
}

// Veriler her değiştiğinde diskteki JSON dosyasına yazılmasını sağlar
function saveToDataFile() {
  try {
    fs.writeFileSync(dataFilePath, JSON.stringify(stockList, null, 2), 'utf8');
  } catch (err) {
    console.error('JSON veri kaydedilirken hata oluştu:', err);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1250,
    height: 850,
    title: "Stock Management System",
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.maximize(); // İlk açılışta tam ekran
  mainWindow.setMenu(null); // Üstteki File, Edit vb. klasikleri tamamen siler
  mainWindow.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

// =======================
// IPC HANDLERS (BACKEND)
// =======================

function validateStock(stock) {
  if (!stock.shipmentCode || !stock.name || stock.quantity === undefined || !stock.unit || stock.price === undefined || !stock.date) {
    return 'Hata: Lütfen tüm alanları eksiksiz bir şekilde doldurunuz!';
  }
  if (stock.quantity <= 0) {
    return 'Hata: Miktar 0 veya daha az olamaz!';
  }
  if (stock.price <= 0) {
    return 'Hata: Fiyat 0 veya daha az olamaz!';
  }
  
  if (stock.date && stock.date.includes('-')) {
    const parts = stock.date.split('-');
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);
    
    const sDate = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (sDate > today) {
      return 'Hata: Gelecek bir tarihe stok giremezsiniz!';
    }
    
    const minDate = new Date(2015, 0, 1);
    if (sDate < minDate) {
      return 'Hata: 2015 yılından daha eski bir tarih giremezsiniz!';
    }
  }
  
  return null;
}

// Stock Receipt (Ekleme)
ipcMain.handle('stock:add', (event, stock) => {
  const validationError = validateStock(stock);
  if (validationError) {
    return { success: false, message: validationError };
  }

  const uniqueKey = `${stock.shipmentCode}_${stock.name.toLocaleLowerCase('tr-TR')}`;
  if (stockList[uniqueKey]) {
    return { success: false, message: 'Hata: Bu sevkiyat kodunda aynı adlı ürün zaten mevcut!' };
  }
  stockList[uniqueKey] = stock;
  saveToDataFile(); // Kalıcı olarak kaydet
  return { success: true, message: 'Stok başarıyla sisteme eklendi ve JSON dosyasına kaydedildi.' };
});

// Stock Update (Güncelleme)
ipcMain.handle('stock:update', (event, oldKey, updatedStock) => {
  const validationError = validateStock(updatedStock);
  if (validationError) {
    return { success: false, message: validationError };
  }

  const newKey = `${updatedStock.shipmentCode}_${updatedStock.name.toLocaleLowerCase('tr-TR')}`;
  if (!stockList[oldKey]) {
    return { success: false, message: 'Hata: Güncellenecek sevkiyat kodu ve ürün adı sistemde bulunamadı!' };
  }
  if (oldKey !== newKey && stockList[newKey]) {
    return { success: false, message: 'Hata: Yeni ürün adı bu sevkiyat kodunda zaten mevcut!' };
  }
  delete stockList[oldKey];
  stockList[newKey] = updatedStock;
  saveToDataFile(); // Kalıcı olarak kaydet
  return { success: true, message: 'Stok başarıyla güncellendi ve kaydedildi.' };
});

// Stock Delete (Silme)
ipcMain.handle('stock:delete', (event, keyToDelete) => {
  if (!stockList[keyToDelete]) {
    return { success: false, message: 'Hata: Silinmek istenen sevkiyat ürünü bulunamadı!' };
  }
  delete stockList[keyToDelete];
  saveToDataFile(); // Kalıcı olarak sil
  return { success: true, message: 'Stok kalıcı olarak sistemden ve JSON dosyasından silindi.' };
});

// Stock Search/View (Görüntüleme ve Arama)
ipcMain.handle('stock:search', (event, criteria) => {
  const stocks = Object.values(stockList);
  
  if (!criteria || !criteria.value) {
    return { success: true, data: stocks };
  }

  const value = criteria.value.toLocaleLowerCase('tr-TR');
  
  const result = stocks.filter(stock => {
      if(criteria.type === 'shipmentCode') return stock.shipmentCode.toString() === value || stock.shipmentCode.toString().includes(value);
      if(criteria.type === 'name') return stock.name.toLocaleLowerCase('tr-TR').includes(value);
      if(criteria.type === 'date') return stock.date.startsWith(value); // startsWith (Yıl-Ay eşleşse yeterli)
      return true;
  });
  
  return { success: true, data: result };
});
