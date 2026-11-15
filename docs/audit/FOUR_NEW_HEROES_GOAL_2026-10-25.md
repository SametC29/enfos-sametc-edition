# Dört yeni kahraman ekleme hedefi — 2026-10-25

Durum: ETKİN. Necrophos, Sand King, Dawnbreaker ve Oracle kaynakta kadroya eklendi. Kadro 44 kahramanda. Dört kahramanın Dota içi doğrulaması bekliyor.

## Amaç ve kapsam

Mevcut 40 kahramanı koruyarak kadroya toplam dört yeni kahraman eklemek ve kadroyu 44 kahramana çıkarmak. Önceden planlanan Necrophos bu dört kahramanın ilkidir; ayrıca beşinci bir ekleme sayılmaz.

1. Necrophos (`npc_dota_hero_necrolyte`): Mage. Kadro, yetenekler, yerelleştirme ve Aghanim bağlantıları kaynakta hazır. [Oyun içi kabul adımları](../heroes/necrolyte/ABILITIES.md#owner-dota-acceptance).
2. Sand King (`npc_dota_hero_sand_king`): Tank. [Yetenek dosyası](../heroes/sand_king/ABILITIES.md).
3. Dawnbreaker (`npc_dota_hero_dawnbreaker`): Fighter. Seçim kaydı, beş ana yetenek ve iki yardımcı yetenek kaynakta hazır. [Yetenek dosyası](../heroes/dawnbreaker/ABILITIES.md).
4. Oracle (`npc_dota_hero_oracle`): Support. Seçim kaydı, beş ana yetenek, Rain of Destiny ve Diviner’s Deck kaynakta hazır. [Yetenek dosyası](../heroes/oracle/ABILITIES.md).

Dört kahraman sırayla eklenir. Son kadro 9 Tank, 9 Fighter, 8 Carry, 9 Mage ve 9 Support içerir.

## Etkin ilerleme — 2026-10-25

- Necrophos seçim listesine ve sunucu kadrosuna Mage olarak eklendi. Kadro 41 kahraman ve 205 ana yetenek içeriyor. Beş yetenek, kahraman adı, Shard ve Scepter açıklamaları dört dilde kayıtlı. Death Seeker bağlantısında edinme, kaybetme, rütbe okuma ve tekrar edinme otomatik testte doğrulandı. Dota içi kabul açık.

- Necrophos için kurulu build6967 / SourceRevision11168076 native hero/ability dosyası arşivlendi. Build6975 / SourceRevision11236380 ile kaynak eşleşmesi doğrulandı. [Kahraman dosyası](../heroes/necrolyte/ABILITIES.md) Q/W/E/R/D sınıflandırmasını, biten kaynak entegrasyonunu ve açık motor kontrollerini kaydeder.
- Sahip Sand King, Dawnbreaker ve Oracle önerisini onayladı. Sand King’in kurulu build6975 kaynak dosyası arşivlendi ve beş Enfos yuvası sınıflandırıldı.
- Sand King dokuzuncu Tank olarak seçim listesine ve sunucu kadrosuna eklendi. Epicenter, Shard ve Scepter yükseltmelerini üstleniyor. Burrowstrike ve Epicenter’ın diğer yeteneklerle bağlantısı Dota’da sınanacak.
- Mevcut Lich değişiklikleri ve diğer katkıcı dosyaları korunur. Sahip kontrollü Dota testi ertelenmiş kalır. Önceki yerel çalışma sınırına uygun olarak uzaktan push veya yayın yapılmaz.

## Uygulama ve kabul

- Her kahraman için ilgili geliştirme, araştırma ve çalışma zamanı doğrulama kurallarını oku; ayrı kahraman dosyaları ve Q/W/E/R/Enfos pasifi için kanıta dayalı KEEP / TUNE / PVE-CONVERT / REPLACE kararlarını kaydet.
- Dota kimliğini koru; mevcut native davranışı temel al. Seviye 50, yetenek başına 10 rütbe ve ayrı ücretsiz Enfos pasifi düzenine uyum sağla.
- Seçim ekranı, sunucu kadrosu, rol ve kadro sayısı kontrolleri, yetenekler, efekt/ses kaynakları ve EN/TR/RU/zh-CN metinlerini birlikte tamamla.
- Her kahramanı sırayla uygula; yetenek, yaşam döngüsü, performans ve mevcut kahramanlarla uyumluluk kontrollerini çalıştır. Katkıcıların mevcut çalışmalarını koru.
- Otomatik doğrulamayı Dota motoru kabulünden ayrı kaydet. Gerçek oyun içi yetenek, görsel/ses, eşli oyun ve yeniden bağlanma testleri yapılana kadar ilgili kabul alanlarını beklemede tut.
- Doğrulanan her mantıksal iş birimini proje Git kurallarına göre kaydet. Workshop yayını için yeni açık sahip talebi gerekir; bu hedef yayın izni içermez.

Tamamlanma: Dört kahramanın entegrasyonu ve gerekli kontrolleri tamamlanmış, gerçek Dota testlerinin sonuçları ve kalan kabul durumları açıkça kaydedilmiş olmalı. Yalnızca plan veya otomatik test geçişi kahramanların oyun içinde doğrulandığı anlamına gelmez.

## 44 kişilik yerel kadro için kabul kaydı

`0966c0e` kaynak adayı için `npm run check` 44 kahraman ve 220 ana yetenek bildirdi, sıfır hatayla tamamlandı. Ayrı KV karşılaştırması, genişleme öncesi `ce3ea26` sürümündeki 40 kahraman tanımının korunduğunu ve seçim listesinin 44 kahramanla bire bir eşleştiğini doğruladı.

`ed78a44` commit’inden çıkarılan temiz kopyada, yerel derlenmiş haritalar ve Git geçmişi sağlanınca tam kontrol paketi yine sıfır hatayla tamamlandı. Bu çalıştırma kaydedilmemiş Lich değişikliklerini içermiyordu. Git arşivi tek başına bu yerel test bağımlılıklarını içermiyor.

| Oturum | Oyun içinde doğrulanacak | Durum |
| --- | --- | --- |
| Normal `enfos` | Dört kahramanı ayrı ayrı seç. Seviye 1, sıfır harcanabilir puan, ücretsiz ilk pasif, gizli yetenek ağacı. İlk dalgada temel yetenekleri dene. | Bekliyor |
| `enfos_test` | İlk ve son rütbelerde Necrophos’un Scythe ve Death Seeker’ı, Sand King’in Caustic Finale ve Epicenter bağlantıları, Dawnbreaker’ın Converge/Land geçişleri ve tek oyunculu Solar Guardian, Oracle’ın False Promise ve Rain/Deck davranışı. | Bekliyor |
| Normal `enfos` eşli oturum | Müttefik hedeflemesi, rakip arenaya geçiş kısıtı, ölüm ve yeniden bağlanma, satın alma sonrası Shard/Scepter/Blessing durumunun korunması. | Bekliyor |

Oturum başına kahraman, sürüm/commit, Dota build’i, hedef, yetenek rütbesi ve gözlenen sonuç kaydedilir. VConsole ve görüntü/ses kanıtları ilgili kahraman dosyasına işlenir. `enfos_test` yükseltmeleri otomatik verdiği için satın alma öncesi karşılaştırma normal `enfos` oturumunda yapılır.
