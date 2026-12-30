# TİTAN • Aşama 2 • v0.2.0

İki kişilik 3D robot satrancı. İkinci oyuncu katılınca tahta açılır. Beyaz başlar. Her oyuncu kendi robotlarını altta görür.

## Nasıl oynanır?

1. Sıra sendeyken kendi robotuna tıkla. Küçük harf etiketleri taşın Türkçe adının baş harfidir. Fareyi üzerinde tutarak adını ve canını görebilirsin.
2. Turkuaz kareye tıklayarak ilerle veya turuncu çerçeveli rakibe tıklayarak onu al. Seçimi kaldırmak için Esc tuşuna bas.
3. Görüş açısını değiştirmek için Üstten görünüm veya Eğik görünüm düğmesini kullan.
4. Şahın tehdit altında kalabilir. Mat kontrolü yoktur. Şahı alınan kaybeder. Son sıradaki piyon otomatik vezir olur. Rok ve geçerken alma kapalıdır.
5. Düello henüz yok. Rakip taş doğrudan alınır. Oyuncu ayrılırsa maç sıfırlanır ve odadaki diğer oyuncu lobide kalır.

## Dosyalar

- server.js ve game.js oda durumunu, sırayı, canı ve geçerli hamleleri sunucuda yönetir.
- public/robots.js altı robotun boy, can, hız ve hasar ayarlarını içerir. Hız ve hasar henüz oynanışı etkilemez. Ayar değişikliğinde sunucuyu yeniden başlat ve tarayıcıyı yenile.
- public/scene.js robotları Three.js geometrileriyle oluşturur. WebGL 2 yoksa 2D görünüm açılır.
- public/index.html, public/style.css ve public/client.js lobi ve tahta arayüzünü içerir.
- test klasöründe kural ve ağ testleri vardır.

## Windows üzerinde çalıştırma

Node.js 24 kur. ZIP'i çıkart ve package.json bulunan klasörde PowerShell aç.

```powershell
npm.cmd ci
npm.cmd test
npm.cmd start
```

http://localhost:3000 adresini iki sekmede aç. Sunucuyu Ctrl+C ile kapat.

## GitHub

Mevcut depo varsa Add file → Upload files ile arşiv içeriğini depo köküne yükle. Aynı adlı dosyaları güncelle, public ve test klasörlerini koru. Commit changes ile kaydet. Daha önce Render servisi açtıysan aynı serviste son commit için dağıtımı kontrol et.

Yeni depo için aşağıdaki adımları izle.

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
- Beyaz e2 → e4 oynasın. Siyah d7 → d5 oynasın. Beyaz e4 × d5 ile piyonu alsın. Her iki ekrandaki konum ve sıra uyuşmalı.
- Siyah hamle sırası beyazdayken hareket edememeli. Engelli kale başlangıçta hareket edememeli.
- Bir sekmeyi kapat. Diğer oyuncu beklemeye dönmeli. Yeni girişte sıfırdan maç başlamalı.
- Yeni maçta sırayla e2-e4, e7-e5, d1-h5, b8-c6, f1-c4, g8-f6, h5xf7, a7-a6, f7xe8 oyna. İki ekranda da Beyaz kazandı yazmalı.
- Otomatik terfi, hareket kuralları, sıra ve lobi testleri için npm test çalıştır.
- Herkes ayrılınca eski kod geçersiz olmalı.

Odalar tek sunucu işleminin belleğindedir. Tek örnek çalıştır. Servis yeniden başlatılırsa odalar silinir.
