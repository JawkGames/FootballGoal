# Football Goal

[Maçı tarayıcıda aç](https://raw.githack.com/JawkGames/FootballGoal/main/index.html)

İstanbul'da geçen, 90 saniyelik Türkiye – Japonya maçı. Phaser 4.3.0 ile hazırlanan 2D mobil tarayıcı oyunu. Kadro ekranında Türkiye'nin dört saha oyuncusundan birini seç. İki kaleci ve kalan yedi saha oyuncusunu bilgisayar yönetir.

| Eylem | Mobil | Klavye |
| --- | --- | --- |
| Koş ve yön ver | Soldaki çubuk | Oklar veya WASD |
| Pas ver / pas iste | Pas | X |
| Şut çek / kayarak müdahale et | Şut | Z |
| Topla veya topsuz zıpla | Zıpla | Boşluk |
| Yıldırım şutu | Gösterge doluyken zıpla, havada şuta dokun | Boşluk, ardından Z |
| Duraklat | Sağ üst düğme | Esc veya P |
| Tam ekran | Menüdeki ekran simgesi | O |

İki takım da Yıldırım şutunu kullanabilir. Şut gücü 9 saniyede yeniden dolar. Yön vererek üst veya alt köşeye nişan alabilirsin. Top yan çizgiden seker. Ofsayt ve faul yok.

## Yerel çalışma

Kök dizinde `python -m http.server 8080 --bind 127.0.0.1` çalıştırıp http://127.0.0.1:8080/ adresini aç. Oyun için paket kurulumu gerekmez. `node tests/match.cjs` simülasyon testlerini çalıştırır.

- `js/match.js` sabit zaman adımlı fizik, kadro, yapay zekâ ve kurallar.
- `js/field.js` Phaser sahnesi, saha perspektifi, animasyonlar ve parçacıklar.
- `js/game.js` arayüz, ses efektleri, dokunmatik kontroller ve klavye.
- `assets/` bu oyun için üretilen maç kapağı, logo, stadyum ve oyuncu başına 8 poz içeren 4×2 saydam WebP sprite atlasları. Hücre boyutu 256×256 piksel.
- `lib/` yerel Phaser ve Barlow yazı tipleriyle lisansları.

Bu ilk sürümde reklam, hesap sistemi ve mağaza entegrasyonu yok. Seçilen oyuncu ve ses tercihi tarayıcının yerel depolama alanında saklanır.
