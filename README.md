# Stock-Management-System
Açıklama: Electron + HTML/CSS/JS ile yapılmış basit stok yönetim uygulaması.

🔧 Proje Dosyaları
index.html
renderer.js
preload.js
main.js
styles.css
stock_data.json : 
package.json
app.py (opsiyonel arka uç / yardımcı script)
Stok_Yonetimi_Baslat.bat (Windows başlatma)
🚀 Kurulum
cd c:\A\envanter_2\new_project
npm install
npm start
Windows için alternatif: Stok_Yonetimi_Baslat.bat
⚙️ Çalıştırma
Uygulama Electron penceresinde açılır.
stock_data.json dosyasında stok verisi tutulur.
Yapılabilecek işler:
stok ekleme
stok güncelleme
stok silme
stok listeleme
📁 Dosya Açıklamaları
main.js: Electron ana süreç
preload.js: Renderer’a güvenli API aracılığı
renderer.js: UI ve olay yönetimi
index.html: arayüz
styles.css: stil
stock_data.json: veri kaydı
package.json: bağımlılıklar ve scriptler
🧪 Test
Şu anda test script’i yok.
Sonraki adım: npm test için Jest/Mocha eklenebilir.
🛠 Geliştirme İpuçları
npm update ile bağımlılık güncelle
Yayınlama için electron-builder veya electron-packager
Veri büyüdükçe JSON → SQLite ya da gerçek DB’ye geç
📬 İletişim
GitHub: https://github.com/Bekdemirberat2/Stock-Management-System
Hazırlayan: (ismini ekle)
Email: (eklemek istersen)
🧾 Commit & push adımları
git add README.md
git commit -m "Add README"
git push -u origin main


