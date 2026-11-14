# Dört yeni kahraman ekleme hedefi — 2026-10-25

Durum: ETKİN — sahip 2026-10-25 tarihinde hedefin başlatılmasını ve ilk kahramanın Necrophos olmasını açıkça istedi. Sohbette dört yeni kahraman için etkin hedef oluşturuldu. İlk iş birimi Necrophos kaynak araştırması ve entegrasyonudur; henüz oyun kadrosuna eklenmiş veya motor içinde doğrulanmış değildir.

## Amaç ve kapsam

Mevcut 40 kahramanı koruyarak kadroya toplam dört yeni kahraman eklemek ve kadroyu 44 kahramana çıkarmak. Önceden planlanan Necrophos bu dört kahramanın ilkidir; ayrıca beşinci bir ekleme sayılmaz.

1. Necrophos (`npc_dota_hero_necrolyte`): Sahip tarafından ilk kahraman olarak kesinleştirildi; kaynak incelemesi başladı.
2. İkinci yeni kahraman: Henüz belirlenmedi.
3. Üçüncü yeni kahraman: Henüz belirlenmedi.
4. Dördüncü yeni kahraman: Henüz belirlenmedi.

Kalan üç kahraman, mevcut kadroda bulunmayan seçeneklerden rol dağılımı ve oynanış çeşitliliği değerlendirilerek önerilecek. Seçimleri kesinleşmeden bu yuvalar için uygulama yapılmayacak. Bu hedef, önceki 41 kahramana genişleme planını toplam 44 kahraman olarak genişletir.

## Etkin ilerleme — 2026-10-25

- Necrophos seçim listesine ve sunucu kadrosuna Mage olarak eklendi. Kadro 41 kahraman ve 205 ana yetenek içeriyor. Beş yetenek, kahraman adı, Shard ve Scepter açıklamaları dört dilde kayıtlı. Death Seeker bağlantısında edinme, kaybetme, rütbe okuma ve tekrar edinme otomatik testte doğrulandı. Dota içi kabul açık.

- Necrophos için kurulu build6967 / SourceRevision11168076 native hero/ability dosyası arşivlendi. [Kahraman dosyası](../heroes/necrolyte/ABILITIES.md) Q/W/E/R/D sınıflandırmasını ve entegrasyon bağımlılıklarını kaydeder. Oyun entegrasyonu ve motor kabulü henüz yapılmadı.
- Sahip diğer üç kahraman için aday önerilmesini istedi. Öneriler: Sand King (Tank; alan kontrolü), Dawnbreaker (Fighter; yakın dövüş ve takım desteği), Oracle (Support; kurtarma ve iyileştirme). Üçü de mevcut40 kadrosunda yok; bu roller Enfos önerisidir. Seçim onayı henüz yok; üretim kayıtları eklenmeyecek.
- Mevcut Lich değişiklikleri ve diğer katkıcı dosyaları korunur. Sahip kontrollü Dota testi ertelenmiş kalır. Önceki yerel çalışma sınırına uygun olarak uzaktan push veya yayın yapılmaz.

## Uygulama ve kabul

- Her kahraman için ilgili geliştirme, araştırma ve çalışma zamanı doğrulama kurallarını oku; ayrı kahraman dosyaları ve Q/W/E/R/Enfos pasifi için kanıta dayalı KEEP / TUNE / PVE-CONVERT / REPLACE kararlarını kaydet.
- Dota kimliğini koru; mevcut native davranışı temel al. Seviye 50, yetenek başına 10 rütbe ve ayrı ücretsiz Enfos pasifi düzenine uyum sağla.
- Seçim ekranı, sunucu kadrosu, rol ve kadro sayısı kontrolleri, yetenekler, efekt/ses kaynakları ve EN/TR/RU/zh-CN metinlerini birlikte tamamla.
- Her kahramanı sırayla uygula; yetenek, yaşam döngüsü, performans ve mevcut kahramanlarla uyumluluk kontrollerini çalıştır. Katkıcıların mevcut çalışmalarını koru.
- Otomatik doğrulamayı Dota motoru kabulünden ayrı kaydet. Gerçek oyun içi yetenek, görsel/ses, eşli oyun ve yeniden bağlanma testleri yapılana kadar ilgili kabul alanlarını beklemede tut.
- Doğrulanan her mantıksal iş birimini proje Git kurallarına göre kaydet. Workshop yayını için yeni açık sahip talebi gerekir; bu hedef yayın izni içermez.

Tamamlanma: Dört kahramanın entegrasyonu ve gerekli kontrolleri tamamlanmış, gerçek Dota testlerinin sonuçları ve kalan kabul durumları açıkça kaydedilmiş olmalı. Yalnızca plan veya otomatik test geçişi kahramanların oyun içinde doğrulandığı anlamına gelmez.
