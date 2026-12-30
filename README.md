# TİTAN v0.4 • Tek dosyalı Render paketi

## Mevcut GitHub ve Render servisi

1. ZIP’i aç. Ana dizindeki titan.cjs dosyasını GitHub'da oyunun package.json dosyasıyla aynı klasöre yükle. Önceki dosyaları silmene gerek yok.
2. Render servisinde Settings bölümünde doğru dalı seç. Root Directory alanı titan.cjs dosyasının olduğu klasörü göstermeli. Dosya deponun ana dizinindeyse bu alan boş kalır.
3. Build Command alanına `node --check titan.cjs`, Start Command alanına `node titan.cjs` yaz. Health Check Path olarak `/health` kullan.
4. Ayarları kaydet ve son commit'i dağıt. Başlangıç günlüğünde TİTAN ve port numarasını, servis adresinin /health yolunda {"ok":true} çıktısını kontrol et.

## Yeni depo

ZIP'in içeriğini doğrudan depo köküne koy. Sunucu tek başına titan.cjs dosyasından çalışır. package.json ve package-lock.json, npm start ve npm ci kullanan kurulumlar için eklendi. render.yaml yeni Blueprint kurulumu içindir.

## Yerel deneme

Node.js 24 bulunan bilgisayarda arşivi aç. titan.cjs dosyasının bulunduğu klasörde terminal aç ve `node titan.cjs` komutunu çalıştır. Tarayıcıda http://localhost:3000 adresine git. Botla oynayabilir veya ikinci sekmeden kodla katılabilirsin. Beyaz e2-e4, siyah d7-d5, beyaz e4-d5 ile düelloya girer.

## Kaynak kodu

kaynak klasörü çalışan paketin eksiksiz düzenlenebilir kaynağını içerir. Bu klasörü Render'ın çalışma dizini olarak seçme. Değişiklik yaparsan kaynak içinde sırasıyla npm ci, npm test ve node build.cjs çalıştır. Üst klasördeki titan.cjs yeniden oluşturulur. Yeni dosyayı GitHub'a yükle. Bu pakette oyun kuralları ve aşama 4 özellikleri korunmuştur.
