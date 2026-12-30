# Orijinal ayarlar

Sahada kalibrasyona başlamadan önceki hesap ayarları. Kodun tamamı git'te
`orijinal-ayarlar` etiketiyle saklı (commit 519de80).

## Silah değerleri

Rüzgar: en uzak menzilde, rüzgar seviyesi başına sapma (m). Yakın atışta menzille orantılı küçülür.

| Silah | Menzil (m) | Saçılma (m) | Rüzgar / seviye (m) |
|---|---|---|---|
| Cremari Mortar | 45–80 | 5.5–12 | 10 |
| HH-d “Peltast” mortar half-track | 45–80 | 2.5–9.45 | 10 |
| Devitt-Caine Mk. IV MMR | 45–80 | 2.5–9.45 | 10 |
| Type C “Charon” gunboat | 75–100 | 2.5–14.5 | 10 |
| 74b-1 Ronan Gunship | 75–100 | 2.5–14.5 | 10 |
| Emplacement House mortar | 10–100 | 0 | 10 |
| 120-68 “Koronides” Field Gun | 100–250 | 22.5–30 | 12 |
| Huber Lariat 120mm | 100–300 | 25–35 | 15 |
| AC-b “Trident” (submarine) | 100–225 | 2.5–8.5 | 12 |
| Naval 120mm | 100–200 | 2.5–8.5 | 12 |
| Huber Exalt 150mm | 100–300 | 25–35 | 22 |
| Lance-46 “Sarissa” | 120–250 | 25–35 | 20 |
| Flood Mk. IX Stain | 120–250 | 25–35 | 20 |
| 50-500 “Thunderbolt” Cannon | 200–350 | 32.5–40 | 26 |
| Naval 150mm | 100–225 | 2.5–8.5 | 22 |
| Tempest Cannon RA-2 | 350–500 | 50 | 25 |
| Storm Cannon | 400–1000 | 50 | 40 |
| DAE 3b-2 “Hades' Net” | 300–575 | 35–52 | 35 |
| R-17 “Retiarius” Skirmisher | 375–500 | 37.5–51 | 30 |
| O'Brien V.200 Squire | 375–500 | 39–51 | 30 |
| Niska-Rycker Mk. IX Skycaller | 275–350 | 37.5–60 | 30 |
| T13 “Deioneus” Rocket Battery | 350–400 | 41.5–57.5 | 30 |
| Rycker 4/3-F Wasp Nest | 375–450 | 37.5–60 | 30 |

## Genel ayarlar

- Rüzgar modeli: **Grows with range** (sapma menzille büyür)
- Yükseklik düzeltmesi: **açık**, varsayılan mermi açısı **45°**
- Ek menzil düzeltmesi: **0 m**

## Sonradan yapılan değişiklikler

| Tarih | Değişiklik | Sebep |
|---|---|---|
| 2026-12-16 | Skycaller rüzgar 30 → 15 m | 3. seviye rüzgarda 4 roketlik volley, 73 m'lik rüzgar düzeltmesine rağmen ~35 m kısa düştü |
| 2026-12-16 | **Geri alındı:** Skycaller 15 → 30 m; tarayıcıda kayıtlı ayarlar ve ölçülmüş düşüşler bir kez sıfırlandı | 15 ile atışlar çok yamuk gitti; kalibrasyona orijinal ayarlardan, atış günlüğüyle baştan başlanıyor |
| 2026-12-16 | Skycaller rüzgar 30 → 18 m | Clahstra'da 2,5 seviye rüzgarda (neredeyse arkadan) volley yine kısa düştü, bir kısmı nişan noktasının dibindeki kayalığa çarptı. 3. seviyedeki ilk volleyle aynı yönde ikinci gözlem. Topluluk hesaplayıcılarında roket değerleri 15–40 m arası, 30 en yükseklerden. |
| 2026-12-21 | Skycaller rüzgar 18 (sahada elle 24 yazılmıştı) → 11 m | İki silah, aynı hedef, 3. seviye rüzgar 282° yönüne. Gerçek sapma tahminin %44'ü kadar: 1. atış 57 m yerine 36 m, 2. atış 58 m yerine 16 m. En iyi uyum 10,6 m. |
| 2026-12-21 | **Rüzgar modeli değişti:** silah başına "seviye başına sapma" yerine oyunun formülü. Kayma = rüzgar çarpanı × rüzgar hızı (m/s) × uçuş süresi, rüzgar yönünde; uçuş süresi mesafe, yükseklik farkı ve mermi açısından. Rüzgar km/h girilir (oyunda 3–25; tulum 0/1/2/3 = 3/8,3/16,7/25 km/h). Çarpan varsayılanı 1,35 (oyunun varsayılanı). Eski kayıtlı seviye 0–5 bir kez ×5 ile km/h'ye çevrildi, ölçülmüş düşüşler sıfırlandı. | Arkadaşın oyun dosyalarından çıkardığı rapor (WindFactor 1,35, rüzgar 3–25 km/h, tulum 4 kademe). Tulum kademeleri ve metinler pak'ta doğrulandı; formül exe'den, doğrulanmadı. 21 Aralık ölçümü (ortalama ~26 m kayma, 280 m) bu formülle ~9 km/h rüzgara denk geliyor. |
| 2026-12-24 | Rüzgar değişim alanı eklendi (artarsa turuncu, azalırsa mavi; varsayılan ±4 km/h). Azimut ve mesafe hesabı değişmedi. | Rüzgarın hızı yönü değişmeden yavaşça artıp azalıyor. ±4 km/h bir varsayım, ölçüm değil. |
| 2026-12-24 | Yeşil alan eklendi: rüzgar seçilen değişimin neresinde olursa olsun saçılma dairesinin içinde kalan yer. | Kesişim, roketlerin düşebileceği alanı gösterir, isabet garantisi değildir. |
| 2026-12-30 | **Storm Cannon rüzgar kuralı değişti:** kayma = rüzgar (m/s) × mesafe ÷ 22,5; 1,35 çarpanı kullanılmıyor (`LR_WIND_SPEED`). RA-2 eski kuralda, yeni kural ayrı bir kutuyla açılıyor. Diğer silahlar aynı. | Oyunun istemci dosyalarındaki `LRArtillery.WindFactor` = 2250 cm/s ve tek bir ölçülmüş atış. Canlı sunucu farklı olabilir, RA-2 denenmedi. Test: `node tests/wind.js`. |

## Saha notları

| Tarih | Not |
|---|---|
| 2026-12-16 | Orijinal ayarlara dönüldükten sonra: **düz zeminde isabetli** (roketle, rüzgar seviyesi düşükken). Yüksek rüzgarda ve yükselti farkı olan bir yerde henüz test edilmedi; sonuç gelince buraya eklenecek. |
| 2026-12-16 | Clahstra, The Vault yanı, Skycaller (rüzgar 30 ayarıyla), rüzgar 2,5 seviye 229° yönüne, atış yönü 201,7°. Videodan ölçüm (ölçek: relic–yol arası 25 m, ~20 px/m; görüntü güney yukarıda): ölçülebilen 5 düşüş menzilde ortalama +5 m (doğru sayılır), yanda ortalama ~45 m **doğuya** (rüzgarın tersi tarafa, dağa doğru). Yan rüzgar fazla düzeltilmiş. Hedefin yeri ekran görüntüsünden ±15–20 m tahmin edildi; 17 roketin 5'i ölçüldü. |
| 2026-12-16 | Aynı yer, Skycaller (sayfa yenilenmediği için hâlâ 30 ile), rüzgar 1 seviye 148° yönüne, atış 209,1°, ayar 275 m (bilinçli: en az saçılma), silah 2 m, hedef 6 m. Dürbün hedefe ortalı video: görünen 2–3 düşüş hedefin ~20–25 m ötesinde, sesten çoğu görüş alanı dışında ve uzakta. **Uzun düştü, ~25–40 m.** Rüzgar bunu açıklamıyor (düzeltme nişanı ~11 m kısaya almıştı), yükseklik +4 m. Kullanıcıya göre silah ve hedef konumları doğru. Sebep henüz bilinmiyor; düşük rüzgarda tekrar test gerek. |
| 2026-12-21 | Clahstra, aynı hedefe iki silahtan aynı anda (Skycaller, rüzgar başına 24 ile), rüzgar 3 seviye 282° yönüne, menzil modeli. **1. silah** The Vault güneyi: nişan 145,5° / düz 279,0 m, düşüş (kullanıcı tahmini merkezi) 141,1° / 292,5 m nişan karşılığında → nişandan 36 m 294° yönüne (tahmin 57 m 282°): 31 m kısa, 19 m sağa. **2. silah** Third Chapter doğusu: nişan 226,3° / 280,5 m, düşüş 218,8° / 264,1 m karşılığında → nişandan 16 m 267° yönüne (tahmin 58 m 282°): 12 m uzun, 10 m sağa. İkisi de rüzgar yönünde ama tahminden az sapmış; ortak en iyi uyum 10,6 m/seviye, kalan hata 13 m ve 11 m (saçılma ±38 m içinde). |
| 2026-12-23 | The Baths yanı, Skycaller, uçaktan çekilmiş video. Reload sonrası tekli atışların sesi 6,97 / 7,35 / 8,12 sn, patlamalar 14,8 / 15,8 / 16,15 sn: **uçuş yaklaşık 8 sn** (eşleme sıraya göre). Sitenin 45° hesabı 275–350 m için 7,5–8,5 sn, uyuyor. Nişan noktası ve rüzgar bilinmediği için sapma ölçülemedi. |
| 2026-12-30 | Storm Cannon, kullanıcının verdiği ölçüm: ayar 177,8° / 836 m, rüzgar ~20,8 km/h 121° yönüne. Ölçülen kayma ~221 m, 124° yönüne; eski hesap 102 m, yeni hesap 215 m. Tek atış, merminin saçılması ±50 m. |

## Geri dönmek için

Sadece bir değeri geri almak: sitede sol paneldeki **Drift per wind level** kutusuna
yukarıdaki tablodaki sayıyı yaz.

Sitenin tamamını bu hale döndürmek (repo klasöründe):

```
git checkout orijinal-ayarlar -- index.html
git commit -m "Orijinal ayarlara dön"
git push
```
