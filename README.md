# TİTAN • Aşama 1

Masaüstü tarayıcıda iki kişilik bağlantı lobisi. Express sayfayı sunar. Socket.io ile oda kodunu, üyeliği ve tarafları sunucu yönetir. Three.js bağımlılığı hazır. Tahta, robotlar, hamleler, can ve düello bu sürümün kapsamı dışında.

## Windows üzerinde çalıştırma

Node.js 24 kur. ZIP'i çıkart ve package.json bulunan klasörde PowerShell aç.

```powershell
npm.cmd ci
npm.cmd test
npm.cmd start
```

http://localhost:3000 adresini iki sekmede aç. Sunucuyu Ctrl+C ile kapat.

## GitHub

1. https://github.com/new üzerinden titan-satranc adlı boş bir depo oluştur. Görünürlüğü kendin seç. README ekleme.
2. Depoda "uploading an existing file" seçeneğini kullan. ZIP'i çıkartıp içindeki dosya ve klasörleri birlikte sürükle. package.json, package-lock.json, server.js ve render.yaml kökte kalmalı. public ve test klasörlerini koru. node_modules yükleme.
3. Commit changes ile main dalına kaydet.

## Render

1. https://dashboard.render.com üzerinden New → Web Service seç. GitHub hesabını bağla ve depoyu seç.
2. Dal main, çalışma ortamı Node, Root Directory boş, Build Command `npm ci --omit=dev`, Start Command `npm start`, Health Check Path `/health`. Free planı seç. PORT otomatik alınır.
3. Deploy Web Service ile başlat. Live durumunda servis adresini aç. İki oyuncu da aynı adresi kullanmalı.
4. Alternatif olarak New → Blueprint ile aynı depodaki render.yaml dosyasını kullan. Tek yöntem yeterli.

## Test listesi

- /health yanıtı {"ok":true} olmalı.
- İlk sekmede ad yaz ve oda oluştur. Altı karakterli kod ve beyaz taraf görünmeli.
- İkinci sekmede farklı adla kodu gir. Katıl veya kod alanında Enter ile bağlan. İki ekranda aynı oyuncular ve farklı taraflar görünmeli.
- Üçüncü sekmede dolu odaya giriş ve hatalı kod reddedilmeli.
- Bir sekmeyi kapat. Diğer oyuncu beklemeye dönmeli. Yeni giriş boş tarafı almalı.
- Herkes ayrılınca eski kod geçersiz olmalı.

Odalar tek sunucu işleminin belleğindedir. Tek örnek çalıştır. Servis yeniden başlatılırsa odalar silinir. Bağlantı kopunca yer ayrılmaz. Diğer oyuncu odadaysa aynı kodla tekrar katılabilirsin.
