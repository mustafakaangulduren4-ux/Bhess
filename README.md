# TİTAN • Aşama 4 • v0.4.0

Oda sahibi adını ve rengini seçer. Beyaz her zaman ilk hamleyi yapar.

- **Bota karşı oyna** ile ATLAS karşı renkte oyuna girer. Siyahı seçersen ilk hamleyi bot yapar. Sunucuyu başlatman gerekir.
- **Oda oluştur** ile davet kodu al. İkinci oyuncu boş rengi alır. Beklerken **Renk değiştir** veya **Bot ekle ve başla** düğmelerini kullanabilirsin. Maç başlayınca renkler sabitlenir.
- Arkadaşının odasına girmek için adını ve kodu yazıp **Katıl** düğmesine bas. Formdaki renk seçimi yalnızca oluşturduğun odayı etkiler.
- ATLAS tek zorluk düzeyinde çalışır. Sunucudaki bot.js hamleleri, olası taş kayıplarını ve rakibin bir sonraki cevabını değerlendirir.

## Nasıl oynanır?

1. Sıra sendeyken hareket edebilen bir robotuna tıkla. Kamera robota geçer. Tahtada ve sağ üst haritada turkuaz hedefler boş, turuncu hedefler rakip taşlıdır.
2. Fareyle bak. Tarayıcı fareyi kilitlemezse sahneye tıkla veya sol tuşu basılı tutup sürükle. V ile dış kamera ve birinci şahıs arasında geçiş yap.
3. WASD ile bakış yönüne göre yürü. Sağ üstteki sarı ok konumunu gösterir. Yürüyüş bir hamle ön izlemesidir. Başka karelerden geçebilirsin, sadece işaretli karelerde bitirebilirsin.
4. Hızlı ulaşmak için Tab, Shift+Tab veya fare tekerleğiyle hedefi değiştir. Sol üstte hedefin adını, küçük haritada beyaz çerçevesini göreceksin. Boşluk ile o kareye git.
5. Hedefte dur ve E ile onayla. Ekranda gösterilen mevcut kare geçerlidir. E tuşu olmadan hamle kaydedilmez. Esc hamleyi iptal edip tahtaya döner. Rakip yalnızca kesinleşmiş hamleyi görür.
6. Örnek olarak e2 piyonunu seç, Tab ile e4 hedefine geç, Boşluk ile git. Ekranda e4 için onay çıkınca E tuşuna bas.
7. Şahın tehdit altında kalabilir. Mat kontrolü yoktur. Şahı alınan kaybeder. Son sıradaki piyon otomatik vezir olur. Rok ve geçerken alma kapalıdır.
8. İki taş da piyon veya kaleyse rakibin karesinde E tuşuna basınca düello açılır. Diğer eşleşmelerde rakip taş doğrudan alınır. Oyuncu ayrılırsa maç sıfırlanır ve odadaki diğer oyuncu lobide kalır.

## Düello

Her iki oyuncu aynı anda arenaya girer. ATLAS da saldıran veya savunan olarak savaşabilir. Üç saniye geri sayımdan sonra 45 saniye boyunca mücadele edilir. Savunan oyuncu da sahneye tıklayıp fareyi kilitlemelidir.

| Kontrol | İşlev |
| --- | --- |
| Fare | Nişan al. Fare kilitlenmezse sol tuşla sürükle. |
| WASD | Hareket et |
| Sol tık | Ateş et. Basılı tutunca silah hazır oldukça ateş eder. |
| Q | Robotun özel yeteneğini kullan |
| Esc | Fare kilidini kaldır. Düello devam eder. |

- Piyon 100 canla başlar. Seri tüfeği isabet başına 12 hasar verir. Siper 2 saniye boyunca hareketi durdurur ve hasarı yaklaşık %75 azaltır. Yeniden kullanım süresi 7 saniyedir.
- Kale 240 canla başlar. Ağır topu isabet başına 30 hasar verir. Kalkan duvarı 2,5 saniye boyunca öndeki 120 derecelik açıdan gelen atışları durdurur. Bu sırada kale yavaşlar. Yeniden kullanım süresi 10 saniyedir.
- Radarda sen turkuaz, rakip turuncu görünür. Sağlık ve yetenek sürelerini sunucu hesaplar.
- Saldıran kazanırsa hedefi alır. Savunan kazanırsa yerinde kalır ve saldıran silinir. Her iki durumda da sıra savunana geçer. Kazanan kalan canını korur. Son sıraya ulaşan piyon tam canlı vezire dönüşür.
- Süre dolduğunda maksimum canının daha büyük oranını koruyan kazanır. Eşitlikte savunan kazanır. Aynı anda iki ölümcül isabette savunan 1 canla kalır.
- Düelloda birinci şahıs kamerası kullanılır. V tuşu tahtada yürürken çalışır. WebGL 2 olmayan cihazlarda düello üstten radar görünümünde sürer.

## Dosyalar

- server.js ve game.js oda durumunu, sırayı, canı ve geçerli hamleleri sunucuda yönetir.
- public/robots.js altı robotun boy, can, hız ve hasar ayarlarını içerir. Yürüme hızı saniyede speed / 4 kare, hızlı geçiş saniyede 9 karedir. Piyon ve kale hasar değerleri düelloda kullanılır. Ayar değişikliğinde sunucuyu yeniden başlat ve tarayıcıyı yenile.
- duel.js sunucudaki savaş döngüsünü, public/arena.js ve public/combat.js düello görünümünü ve kontrollerini içerir.
- navigation.js sunucuda konum, hız ve hedef kontrolünü yapar. public/pilot.js kamera, mini harita ve klavye girişlerini yönetir.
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
- Siyahı seç ve botla oyna. Beyaz bot hamle yaptıktan sonra siyahla oyna ve botun cevabını kontrol et. Ayrıl ve beyazla yeni oda kur.
- İlk sekmede ad yaz ve oda oluştur. Altı karakterli kod ve beyaz taraf görünmeli.
- İkinci sekmede farklı adla kodu gir. Katıl veya kod alanında Enter ile bağlan. İki ekranda aynı oyuncular ve farklı taraflar görünmeli.
- Üçüncü sekmede dolu odaya giriş ve hatalı kod reddedilmeli.
- e2 seçildiğinde fareyle bak, V ile kamera değiştir. Başlangıçta E hamle yapmamalı. W ile e3 üzerine gel, Esc ile geri dön. Piyon e2 üzerinde kalmalı.
- Beyaz e2 → e4 oynasın. Siyah d7 → d5 oynasın. Beyaz e4 → d5 ile düelloya girsin. Savunan ateş etmezken beyaz isabetli atışlarla kazansın. İki ekranda da beyaz piyon d5 üzerinde olmalı ve sıra siyaha geçmeli.
- Yeni maçta aynı hamleleri yapıp yalnızca savunan ateş etsin. Siyah piyon d5 üzerinde kalmalı, e4 boşalmalı.
- Kale testi için yeni maç aç. Beyaz a2-a4, siyah b7-b5, beyaz a4-b5 oynayıp düelloyu kazansın. Siyah h7-h6 oynasın. Beyaz kale a1-a7 ile piyona saldırsın. Q ile ön kalkanı, sağlığı ve ağır topu dene.
- Siyah hamle sırası beyazdayken hareket edememeli. Engelli kale başlangıçta hareket edememeli.
- Bir sekmeyi kapat. Diğer oyuncu beklemeye dönmeli. Yeni girişte sıfırdan maç başlamalı.
- Yeni maçta sırayla e2-e4, e7-e5, d1-h5, b8-c6, f1-c4, g8-f6, h5xf7, a7-a6, f7xe8 oyna. İki ekranda da Beyaz kazandı yazmalı.
- Otomatik terfi, hareket kuralları, sıra ve lobi testleri için npm test çalıştır.
- Herkes ayrılınca eski kod geçersiz olmalı.

Odalar tek sunucu işleminin belleğindedir. Tek örnek çalıştır. Servis yeniden başlatılırsa odalar silinir.
