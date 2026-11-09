# EWA Radar v52 — Tek paket

Bu ZIP 96 dosya içerir. Uygulama kaynakları, gerekli yapılandırmalar, test:offline komutunun çalıştırdığı tüm testler ve v52 gerçek PDF testi dahildir.

## GitHub / Vercel

1. ZIP dosyasını açın ve içindeki dosya/klasörleri GitHub deposunun kök dizinine yükleyin. ZIP dosyasının kendisini kaynak kod yerine yüklemeyin.
2. package.json kök dizinde olmalıdır. Klasör yapısını koruyun.
3. Vercel: Framework Next.js; Node.js 22; install: pnpm install --frozen-lockfile; build: pnpm run build:vercel.
4. Yayın sonrası kendi raporunuzu yükleyip kaynak maddeleri, seviyeleri ve Excel çıktısını kontrol edin.

## Doğrulama

v52 kaynak kodunda 140 otomatik test, gerçek MSP PDF analiz/Excel testi ve üretim derlemesi geçti. Bu tek paket için uygulama kodu değiştirilmedi; geçmiş sürüm dokümanları ve test:offline dışında kalan eski yardımcı testler çıkarıldı.

Ayrıntılar CHANGELOG-v52.md içinde. Bu paket henüz Vercel'e yayınlanmadı ve canlı tarayıcı testi yapılmadı.

Komutlar:
- pnpm install --frozen-lockfile
- pnpm test:offline
- pnpm build
- node --experimental-strip-types qa/v52-real-pdf.mjs /yerel/rapor.pdf

Son komut v52 doğrulamasındaki özel MSP raporu için beklenen sonuçları denetler. Özel rapor pakete dahil değildir.
