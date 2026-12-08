# v58 - Son doğrulama ve SQL kaynak tutarlılığı

Aynı SQL hash için farklı tablolardan alınan toplam süre, çalıştırma sayısı ve ortalama sürenin bağımsız maksimumları birleştiriliyordu. Artık bu üç değer aynı kaynak satırından birlikte alınır. Word tablo, metin ve PDF koordinat ayrıştırma yollarında aynı birleştirme kuralı kullanılır. Bellek ve örnek sayıları kendi ölçüm alanlarında korunur.

Gerçek S4P raporunda e5b04bc5ac28091b069ca599547f0aed hash çalıştırma sayısı 2.344.729 yerine süre tablosundaki 1.813.915 olarak düzeltildi. Özgün Word XML içindeki 20 süre satırı; toplam süre, çalıştırma ve ortalama süre alanlarıyla bağımsız olarak karşılaştırıldı.

RTCCTOOL özel açıklaması ancak rapordaki Note ve Support Package seviyeleri eşleşiyorsa kullanılır. Doğrudan aktarım açıklaması da kaynak Note ve tarihle sınırlıdır. Farklı seviyeli veya tarihli raporda bu özel açıklama uygulanmaz.

Doğrulama: 154 otomatik test, TypeScript, production build başarılı. Lint 0 hata; mevcut img optimizasyon uyarısı var. S4P Word: 25 bulgu / 35 birleşik aksiyon; MSP PDF: 21 bulgu / 30 SAP önerisi, öneri renkleri 4 kırmızı, 10 sarı, 2 yeşil, 14 okunamayan. PDF testinde standart font dosyası uyarıları oluştu, testler geçti.

Sınırlar: Doğrulama bu iki gerçek rapor ve otomatik testler kapsamındadır; her EWA biçimi için doğruluk garantisi değildir. Kapsam yüzdesi analiz doğruluk puanı değildir. Okunamayan seviye yeşil sayılmaz. Kaynakta eşleşmeyen İngilizce metin için çeviri uydurulmaz. Canlı Vercel yayını ve canlı tarayıcı üzerinden dosya yükleme testi yapılmadı.

# v57 - Kullanıcının aksiyon listesi şablonu

Ana Excel sayfası verilen sekiz sütunlu şablona uyarlandı: No, Aksiyon maddesi, Aksiyon Planı, Sistem, Sorumlu, Başlama Tarihi, Bitiş Tarihi, Son Durum. EWA madde referansları aksiyon başlığında korunur. Tarihler ve son durum kullanıcı takibi için boş bırakılır. A001 türü ID ve kaynak ayrıntıları sekmesi kaldırıldı. SAP önerileri aynı aksiyon listesinde eşleştirilir; teknik SQL, HANA parametreleri, destek takvimi ve komponent sekmeleri ayrı tutulur.

S4P örneği: 35 aksiyon, 23 SQL, 15 HANA parametresi, 8 destek kaydı, 25 komponent. 151 otomatik test geçti. Canlı Vercel yayını yapılmadı.

# v56 - Tek aksiyon takibi

SAP önerileri ile analiz aksiyonları tek takip tablosunda birleştirildi. Aynı bölümdeki tekil analiz eşleşmesi ve parametre önerisi için tanımlı özel eşleşme kullanılır. Çelişen seviyeler veya belirsiz birden fazla eşleşme birleştirilmez. Numara okunamayan kayıtlarda tam kaynak yolu gerekir. Özgün metinler ve seçilen çeviriler Kaynak detayları sekmesinde korunur. ID bağlantıları takip ile kaynak arasında geçiş sağlar. SQL, parametre, destek ve komponent tabloları ayrı kalır.

S4P: 25 analiz + 20 SAP önerisi, 10 eşleşme, 35 takip kaydı. 151 otomatik test, TypeScript ve dışa aktarma dosyası kontrolleri. Canlı Vercel yayını yapılmadı.

# v55 - Okunaklı Excel dışa aktarımı

Ana aksiyon listesi 12 yerine 9 sütun. Uzun aksiyon, kanıt, kaynak ve özgün metin Aksiyon ayrıntıları sekmesinde aynı No ile korunur. SAP önerileri kısa önizleme sunar; tam seçilen dil ve özgün metin SAP ayrıntıları sekmesindedir. SQL ve parametreler ayrı kalır. Daha dar sütunlar, sabit başlıklar, durum seçimi ve yatay baskı düzeni.

149 otomatik test ve TypeScript kontrolü geçti. Gerçek S4P Word XML raporunda 25 bulgu / 25 aksiyon doğrulandı. Örnek XLSX dosyası XML sırası ve veri sayıları denetlendi. Canlı Vercel yayını yapılmadı.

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
