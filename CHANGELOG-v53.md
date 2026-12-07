# v53 - Kaynak içerik kapsamı

PDF, Word XML, DOCX ve HTML okuyucuları, teknik gözlem filtrelerinden geçmeyen kaynak metni de bölümüne bağlı olarak korur. PDF'de satıra sığmayan bölüm başlıkları birleştirilir. Kaynak metin hiçbir zaman kendiliğinden bulguya veya risk seviyesine dönüştürülmez.

Yeni Kaynak Denetimi panelinde madde veya metin aranabilir; yalnızca ek inceleme gereken bölümler süzülebilir. Her bölümde neden listede olduğu ve okunan özgün metin gösterilir.

Yüzde artık açıkça İçerik okuma kapsamı olarak etiketlenir. Gözlem/öneri/tablo çıkarılanlar, yalnızca kaynak metni okunanlar, boş üst başlıklar ve yeterli içerik çıkarılamayanlar ayrı sayılır. Boş üst başlıklar kapsam payına eklenmez. Metni okumak grafiklerin veya teknik durumun tamamen yorumlandığını göstermez.

## Gerçek rapor kontrolü

Daha önce sağlanan 179 sayfalık MSP PDF'sinde:
- Önce: 357/432 bölüm, %83.
- Sonra: 414/432 bölüm, %96 içerik okuma kapsamı.
- 357 bölümde gözlem/öneri/tablo; 57 bölümde ek kaynak metin; 18 boş üst başlık.
- Otomatik teknik çıkarım sayısı artmış gibi gösterilmez. 57 bölüm kaynak incelemesi gerektirir.
- 30 öneri: 4 kırmızı, 10 sarı, 2 yeşil, 14 seviye doğrulanamadı. 21 bulgu.
- Excel'de 30 öneri ve kaynak seviye eşleşmeleri doğrulandı.

145 otomatik test, production build ve TypeScript geçti. Lint: 0 hata, mevcut img optimizasyon uyarısı. Canlı tarayıcı testi ve Vercel yayını yapılmadı.

Kullanıcının 30.11.2026–06.12.2026 dönemini gösteren 127/151 ekranına ait rapor dosyası bu çalışmada sağlanmadığı için o raporda yeni yüzde doğrulanamadı. Buradaki %96, eski MSP test raporuna aittir; bütün raporlar için garanti değildir.

## Testler

pnpm test:offline
node --experimental-strip-types qa/v53-real-pdf.mjs /yerel/MSP-raporu.pdf
pnpm build

Özel EWA raporları dağıtım paketinde yoktur.
