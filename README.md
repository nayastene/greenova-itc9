# GREENOVA

GREENOVA adalah website edukasi interaktif tentang energi terbarukan dan pengelolaan lingkungan untuk pelajar Indonesia. Pengunjung tidak hanya membaca, tetapi juga memutar turbin, mengatur debit air, memilah sampah, dan menghitung kebutuhan listrik rumah lewat model 3D.

Karya ini dibuat untuk lomba Web Development ITC 9.0 kategori SMA/SMK, subtema energi terbarukan dan lingkungan.

**Demo:** https://nayastene.github.io/greenova-itc9/

## Fitur

| Fitur | Yang bisa dilakukan |
| --- | --- |
| Pulau energi | Diorama 3D yang mengikuti jam WIB. Pagi, siang, sore, dan malam berganti otomatis, atau diatur sendiri lewat penggeser jam. |
| Energi terbarukan | Lima pembangkit 3D: surya, angin, hidro, biomassa, dan geotermal. Kekuatan sumbernya bisa diatur, lalu listriknya terlihat mengalir lewat trafo, tiang, dan kabel sampai ke rumah. |
| Pilah sampah | Kartu empat kategori sampah: organik, daur ulang, residu, dan B3. |
| Game pilah sampah | Sepuluh soal. Sampah diseret ke tong, atau tongnya diklik. Setiap jawaban diberi penjelasan. |
| Panduan lingkungan bersih | Enam kebiasaan praktis di rumah, sekolah, dan lingkungan. |
| Simulator panel surya | Menghitung jumlah panel, produksi listrik, dan penghematan per bulan. Panel di atap 3D mengikuti hasilnya. |
| Kalkulator listrik rumah | Alat listrik di ruangan 3D bisa dinyalakan, lalu pemakaian dan biayanya dihitung. Hasilnya bisa dikirim ke simulator. |
| Pusat pengetahuan | Delapan artikel dengan pencarian dan filter kategori. |
| Kuis | Delapan soal dengan pembahasan dan skor akhir. |

## Alur pengguna

1. Pengunjung mengenal ide besarnya di pulau energi, lalu menekan salah satu titik untuk membaca penjelasan.
2. Di bagian Energi, pengunjung membandingkan lima sumber energi dan mengatur kekuatannya.
3. Di bagian Lingkungan, pengunjung mempelajari kategori sampah dan mencobanya dalam game.
4. Di bagian Simulator, pengunjung menghitung listrik rumah, lalu mengirim hasilnya ke simulator panel surya.
5. Di bagian Pengetahuan, pengunjung membaca artikel dan menguji pemahaman lewat kuis.

## Teknologi

| Teknologi | Alasan |
| --- | --- |
| HTML5 semantik | Struktur halaman jelas dan ramah pembaca layar. |
| CSS3 | Grid, Flexbox, dan variabel CSS untuk tema terang dan gelap tanpa framework. |
| JavaScript ES Modules | Kode terbagi per fitur dan berjalan langsung di browser tanpa proses build. |
| Three.js r128 | Menampilkan model 3D dengan WebGL. Semua model disusun dari kode, tanpa berkas model dari luar. |
| localStorage | Mengingat pilihan tema pengguna. |

## Struktur folder

```text
greenova-itc9/
├── index.html
├── README.md
├── css/
│   ├── tokens.css
│   ├── base.css
│   └── components.css
├── data/
│   ├── energy.js
│   ├── waste.js
│   ├── appliances.js
│   └── knowledge.js
└── js/
    ├── main.js
    ├── ui.js
    ├── three-utils.js
    ├── models.js
    ├── waste-items.js
    ├── feature-*.js
    ├── scene-*.js
    └── energy/
        ├── parts.js
        ├── grid.js
        ├── hall.js
        ├── surya.js
        ├── angin.js
        ├── hidro.js
        ├── biomassa.js
        └── geotermal.js
```

- `data/` menyimpan isi materi, terpisah dari tampilan.
- `feature-*.js` mengatur tombol, formulir, dan perhitungan.
- `scene-*.js` menyusun adegan 3D untuk setiap fitur.
- `js/energy/` berisi lima pembangkit listrik serta bagian bersama seperti kabel, tiang, dan gedung.

## Menjalankan di komputer sendiri

ES Modules harus dibuka lewat server lokal, bukan dengan klik dua kali pada `index.html`.

1. Unduh atau clone repositori ini.
2. Buka foldernya di Visual Studio Code.
3. Pasang ekstensi Live Server, lalu pilih **Open with Live Server** pada `index.html`.

Alternatif dengan Python:

```bash
python -m http.server 5500
```

Setelah itu buka `http://localhost:5500`. Koneksi internet diperlukan untuk memuat Three.js dan font.

## Aksesibilitas dan performa

- Semua kontrol bisa dipakai dengan keyboard, dan fokusnya terlihat jelas.
- Animasi dikurangi saat perangkat memakai pengaturan *reduced motion*.
- Adegan 3D baru dimuat saat mendekati layar dan berhenti saat tidak terlihat.
- Jika perangkat tidak mendukung WebGL, materi dan perhitungan tetap bisa dipakai.

## Tim dan kontribusi

Tim mengembangkan situs ini dari [prototipe GREENOVA](https://inquisitive-taffy-e31fe1.netlify.app/) yang sudah memuat game pilah sampah, simulator panel surya, kalkulator listrik rumah, dan kuis.

| Peran | Kontribusi |
| --- | --- |
| Konsep dan desain (1 anggota) | Menentukan konsep situs, meriset materi, merancang tampilan dan visualisasi, serta mengarahkan penerapan desain. |
| Informasi dan prototipe · [@darys-gm](https://github.com/darys-gm) dan [@Fauzank216](https://github.com/Fauzank216) | Bersama-sama menyusun informasi edukatif dan membangun prototipe situs. |

<details>
<summary>Contoh materi dari prototipe awal</summary>

**Kuis energi**

> Sumber energi mana yang memanfaatkan panas dari dalam bumi?

Pilihan jawaban meliputi Biomassa, Geotermal, dan Hidro.

**Simulator panel surya**

> Asumsi: panel 550 Wp seluas 2,6 m², efisiensi sistem 80%, 30 hari.

</details>

## Pernyataan penggunaan AI

Tim menggunakan Claude dari Anthropic untuk menghasilkan kode situs dalam repositori ini berdasarkan prototipe dan arahan desain tim. Kode tersebut mencakup pembuatan model 3D, penerapan interaksi pengguna, dan penyempurnaan tampilan situs.
