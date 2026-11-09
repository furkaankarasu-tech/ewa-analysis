# v52 — PDF kaynak seviyeleri ve SAP terimleri

- PDF Check Overview tablosunda Topic ve Subtopic sütunları ayrı okunur; satıra sığmayan başlıklar birleştirilir. Yalnızca tek ve tam başlık eşleşmesi kullanılır.
- Rating Check Performed tablolarındaki her satır kendi bölümüne bağlanır.
- Rating/Status/Overall Status sütunları ve HANA'nın başlıksız tek satırlık trafik lambaları okunur.
- Açık SAP renk belirteçleri (@01\QGreen@ gibi) rating hücresinde tanınır.
- Grafikler, renkli başlıklar ve açıklama legend'ları seviye kanıtı sayılmaz.
- Üst bölümün seviyesi alt öneriye kopyalanmaz. Ayrı seviye bulunmayan/okunamayan önerilere açıklama eklenir.
- Transport/import teknik terimleri korunur; nakliye/ithalat biçimindeki hatalı makine çevirileri reddedilir. Kontrol edilmiş cümleler önceki makine çıktısından önceliklidir.

## Doğrulama

Kullanıcının sağladığı 179 sayfalık MSP EWA PDF'si, gerçek PDF.js metin çıkarımı ve raster çizimiyle analiz edildi. Özel rapor dosyası pakete dahil değildir.

30 öneri: 4 kırmızı, 10 sarı, 2 yeşil, 14 unknown. Önceki ekranda 1 kırmızı ve 29 unknown görünüyordu.

Kontrol edilen örnekler:
- 3.2, sayfa 8: yeşil (Check Overview ve yerel kontrol tablosu).
- 3.4.1, sayfa 9: sarı (RTCCTOOL).
- 4.1, sayfa 11: kırmızı (bakım dönemi).
- 10.1.2, sayfa 33: kırmızı (SYSTEM kullanıcısı).
- 17.5.2.4, sayfa 59: sarı (tablo belleği).
- 17.5.2.5, sayfa 60: kırmızı (Indexserver belleği).
- 17.7.3, sayfa 70: kırmızı (consistency check).
- 1.1, 3.3 ve 10.1.1.1: bağımsız seviye doğrulanamadı; üst bölümden renk türetilmedi.

140 otomatik test geçti. Gerçek PDF → analiz → Excel zinciri geçti; 30 öneri satırı ve kaynak maddelerindeki seviyeler eşleşti. Production build ve TypeScript geçti. Lint: 0 hata, mevcut img optimizasyon uyarısı.

Bu sürüm Vercel'e yayınlanmadı. Gerçek PDF testi Node ortamında PDF.js ve aynı canvas sürümüyle yürütüldü; canlı tarayıcı testi yapılmadı. Başka PDF yerleşimleri veya taranmış raporlar bu sonuçlarla garanti edilmez.

## Çalıştırma

pnpm install --frozen-lockfile
pnpm test:offline
node --experimental-strip-types qa/v52-real-pdf.mjs /yerel/rapor.pdf
pnpm build

Son komuttaki gerçek rapor testi, yukarıdaki MSP raporuna ait beklenen sonuçları doğrular. Rapor yolunu sizin bilgisayarınızdaki dosya ile değiştirin.
