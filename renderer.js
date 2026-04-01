// DOM Seçimleri
const navItems = document.querySelectorAll('.nav-item');
const views = document.querySelectorAll('.view');

// Görüntüleme & Arama Alanı Seçimleri
const searchTypeSelect = document.getElementById('search-type-select');
const searchInput = document.getElementById('search-input');
const btnSearch = document.getElementById('btn-search');
const stockTableBody = document.getElementById('stock-table-body');
const themeToggleBtn = document.getElementById('theme-toggle');

// Başlangıç Tema Yüklemesi
if(localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-theme');
    themeToggleBtn.innerHTML = '☀️ Açık Tema';
}

themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    if(document.body.classList.contains('dark-theme')) {
        localStorage.setItem('theme', 'dark');
        themeToggleBtn.innerHTML = '☀️ Açık Tema';
    } else {
        localStorage.setItem('theme', 'light');
        themeToggleBtn.innerHTML = '🌙 Karanlık Tema';
    }
});

/**
 * Kullanıcı Hata mesajlarını veya Başarı mesajlarını ekrana kırmızı / yeşil şekilde basar
 */
function showMessage(elementId, message, isError = true) {
    const el = document.getElementById(elementId);
    el.textContent = message;
    
    if (isError) {
        el.className = 'error-msg';
    } else {
        el.className = 'success-msg';
    }
    
    // 5 Saniye sonra mesajı temizle
    setTimeout(() => {
        el.textContent = '';
        el.className = isError ? 'error-msg' : 'success-msg';
    }, 5000);
}

// ----------------------------------------------------
// UI YÖNLENDİRME (NAVIGASYON)
// ----------------------------------------------------
navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        switchView(item.dataset.view);
        
        // Aktif sınıfı ekle/çıkar
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        // Eğer stok görüntülemeye geçildiyse anında bütün listeyi yükle
        if(item.dataset.view === 'view-stock') {
            fetchAndRenderStocks();
        }
    });
});

function switchView(viewId) {
    views.forEach(view => {
        view.classList.remove('active-view');
        if(view.id === `view-${viewId}`) {
            view.classList.add('active-view');
        }
    });
}

// Arama kutusunun mantığı değiştirme (Select'e göre İnput type değiştirme)
searchTypeSelect.addEventListener('change', (e) => {
    const searchType = e.target.value;
    if(searchType === 'date') {
        searchInput.type = 'month'; // 'date' yerine 'month' yapıldı (Sadece Yıl ve Ay)
    } else if (searchType === 'shipmentCode') {
        searchInput.type = 'text';
    } else {
        searchInput.type = 'text';
    }
    searchInput.value = '';
    fetchAndRenderStocks(); // Tur değiştiginde verileri resetlemek adina
});


// ----------------------------------------------------
// IPC FRONTEND <-> BACKEND HABERLEŞMESİ (CRUD)
// ----------------------------------------------------

// 1. STOK EKLEME (CREATE)
document.getElementById('form-add-stock').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const shipmentCode = document.getElementById('add-shipment-code').value.trim();
    const name = document.getElementById('add-name').value.trim();
    const quantity = document.getElementById('add-quantity').value.trim();
    const unit = document.getElementById('add-unit').value.trim();
    const price = document.getElementById('add-price').value.trim();
    const date = document.getElementById('add-date').value.trim();

    if (!shipmentCode || !name || !quantity || !unit || !price || !date) {
        showMessage('msg-add-error', 'Lütfen tüm alanları eksiksiz bir şekilde doldurunuz.', true);
        return;
    }

    const stock = {
        shipmentCode: shipmentCode,
        name: name,
        quantity: parseInt(quantity),
        unit: unit,
        price: parseFloat(price).toFixed(2),
        date: date
    };

    const result = await window.api.addStock(stock);
    
    if(result.success) {
        showMessage('msg-add-success', result.message, false);
        e.target.reset(); // formu boşalt
    } else {
        // ID mevcutsa KIRMIZI uyarı
        showMessage('msg-add-error', result.message, true);
    }
});


// 2. STOK GÜNCELLEME (UPDATE)
document.getElementById('form-update-stock').addEventListener('submit', async (e) => {
    e.preventDefault();
    const shipmentCode = document.getElementById('update-shipment-code').value.trim();
    const oldName = document.getElementById('update-old-name').value.trim();
    const newName = document.getElementById('update-name').value.trim();
    const quantity = document.getElementById('update-quantity').value.trim();
    const unit = document.getElementById('update-unit').value.trim();
    const price = document.getElementById('update-price').value.trim();
    const date = document.getElementById('update-date').value.trim();

    const oldKey = `${shipmentCode}_${oldName.toLocaleLowerCase('tr-TR')}`;

    const stock = {
        shipmentCode: shipmentCode,
        name: newName,
        quantity: parseInt(quantity),
        unit: unit,
        price: parseFloat(price).toFixed(2),
        date: date
    };

    const result = await window.api.updateStock(oldKey, stock);
    
    if(result.success) {
        showMessage('msg-update-success', result.message, false);
        e.target.reset();
    } else {
        showMessage('msg-update-error', result.message, true);
    }
});


// 3. STOK SİLME (DELETE)
document.getElementById('form-delete-stock').addEventListener('submit', async (e) => {
    e.preventDefault();
    const shipmentCode = document.getElementById('delete-shipment-code').value.trim();
    const name = document.getElementById('delete-name').value.trim();
    
    const keyToDelete = `${shipmentCode}_${name.toLocaleLowerCase('tr-TR')}`;

    const result = await window.api.deleteStock(keyToDelete);
    if(result.success) {
        showMessage('msg-delete-success', result.message, false);
        e.target.reset();
    } else {
        showMessage('msg-delete-error', result.message, true);
    }
});


// 4. STOK GÖRÜNTÜLEME VE ARAMA (READ / SEARCH)
btnSearch.addEventListener('click', () => {
    fetchAndRenderStocks();
});

searchInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        fetchAndRenderStocks();
    }
});

async function fetchAndRenderStocks() {
    const value = searchInput.value.trim();
    const currentSearchType = searchTypeSelect.value;
    
    const criteria = {
        type: currentSearchType,
        value: value
    };
    
    const result = await window.api.searchStock(criteria);
    renderTable(result.data);
}

function renderTable(dataArray) {
    stockTableBody.innerHTML = '';
    
    if(dataArray.length === 0) {
        stockTableBody.innerHTML = '<tr><td colspan="5" class="empty-table-msg">Şu anda sistemde hiçbir kayıt bulunamadı! Lütfen arama kriterlerinizi değiştirin.</td></tr>';
        return;
    }
    
    dataArray.forEach(stock => {
        const unitDisplay = stock.unit ? stock.unit : 'Adet';
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#<b>${stock.shipmentCode}</b></td>
            <td>${stock.name}</td>
            <td>${stock.quantity} ${unitDisplay}</td>
            <td>${stock.price} ₺</td>
            <td>${stock.date}</td>
        `;
        stockTableBody.appendChild(tr);
    });
}
