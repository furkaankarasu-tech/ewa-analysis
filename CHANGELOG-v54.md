# v54 - S4P kapsam sayacının düzeltilmesi

Kullanıcının 30.11.2026–06.12.2026 S4P Word XML raporunda v53 sonucu yeniden üretildi: 132/151, %87. Dağılım 127 gözlem/öneri/tablo, 5 yalnızca kaynak metin, 19 içeriksiz görünen başlıktı.

XML yapısı incelendiğinde 18 başlığın bağımsız metin, tablo veya görsel içermeyen ve yalnızca alt bölümleri gruplandıran başlıklar olduğu doğrulandı. 6 Workload Overview S4P bölümünde ise iki görsel bulundu. Bu bölüm boş üst başlık olarak sayılmamalıdır.

Yeni sayaç: 132/133 içerikli bölüm, yuvarlanmış %99. Toplam 151 başlık ve hesap dışında kalan 18 boş üst başlık açıkça gösterilir. Eski tüm başlıklar oranı %87 de açıklamada korunur.

Bu değişiklik daha fazla veri okunduğu veya daha fazla teknik yorum yapıldığı anlamına GELMEZ. Sayaç paydası düzeltilmiştir. Görseller okunmuş sayılmaz; teknik çıkarım 127 bölümde, yalnızca kaynak metin 5 bölümde kalır. Grafik içeren bölümün kaynak denetiminde iki görsel bilgisi gösterilir.

Boş üst başlık tespiti Word XML'in doğrudan bölüm yapısından doğrulanır. Diğer biçimlerde yalnızca başlık yolundan tahmin edilen üst bölümler kapsam hesabından otomatik çıkarılmaz. Kısa metin veya görsel varsa bölüm de çıkarılmaz.

## Doğrulama

149 otomatik test geçti. Kullanıcının gerçek S4P dosyasıyla analiz ve Excel zinciri geçti: 25 bulgu, Excel'de 25 aksiyon satırı. Production build ve TypeScript geçti. Lint: 0 hata, mevcut img optimizasyon uyarısı.

Gerçek rapor testini çalıştırma:
node --experimental-strip-types qa/v54-real-word.mjs /yerel/S4P-raporu.doc

Özel rapor pakete dahil değildir. Canlı tarayıcı testi ve Vercel yayını yapılmadı.
