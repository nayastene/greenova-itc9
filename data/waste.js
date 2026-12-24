export const WASTE_CATEGORIES = [
  {
    id: "organik",
    nama: "Organik",
    deskripsi: "Sisa makhluk hidup yang bisa membusuk secara alami dan kembali menjadi hara tanah.",
    contoh: ["Kulit buah", "Sisa sayur", "Nasi basi", "Daun kering", "Ampas kopi"],
    caraBuang: "Tiriskan dulu airnya, lalu masukkan ke komposter atau tong tertutup. Jangan dicampur plastik.",
    daurUlang: "Bisa diolah menjadi kompos, biogas, atau pakan maggot."
  },
  {
    id: "daur-ulang",
    nama: "Daur ulang",
    deskripsi: "Bahan yang masih bisa diproses pabrik menjadi barang baru, asalkan bersih dan kering.",
    contoh: ["Botol plastik", "Kardus", "Koran", "Kaleng minuman", "Botol kaca"],
    caraBuang: "Kosongkan, bilas, keringkan, lalu pipihkan. Kelompokkan per bahan sebelum disetor.",
    daurUlang: "Bisa disetor ke bank sampah atau pengepul dan punya nilai jual."
  },
  {
    id: "residu",
    nama: "Residu",
    deskripsi: "Sampah yang sulit didaur ulang karena kotor, berlapis, atau tercampur banyak bahan.",
    contoh: ["Tisu bekas", "Popok", "Pembalut", "Puntung rokok", "Kemasan berlapis"],
    caraBuang: "Bungkus rapat supaya higienis, lalu buang ke tong residu untuk diangkut petugas.",
    daurUlang: "Umumnya berakhir di TPA. Cara terbaik adalah mengurangi pemakaiannya."
  },
  {
    id: "b3",
    nama: "B3",
    deskripsi: "Bahan Berbahaya dan Beracun. Jumlahnya sedikit, tetapi bisa mencemari tanah dan air.",
    contoh: ["Baterai", "Lampu neon", "Kaleng aerosol", "Obat kedaluwarsa", "Oli bekas"],
    caraBuang: "Simpan terpisah dalam wadah tertutup, lalu serahkan ke tempat pengumpulan khusus B3.",
    daurUlang: "Harus ditangani pengolah berizin. Jangan dibakar, dikubur, atau dibuang ke saluran air."
  }
];

export const WASTE_GAME_ITEMS = [
  { nama: "Botol plastik", kategori: "daur-ulang", bentuk3d: "botol", warna: "#8fd3e8", penjelasan: "Botol plastik bening bisa diolah menjadi serat kain atau botol baru. Kosongkan, bilas, lalu pipihkan." },
  { nama: "Kulit pisang", kategori: "organik", bentuk3d: "pisang", warna: "#f2c230", penjelasan: "Kulit pisang cepat membusuk dan cocok menjadi bahan kompos yang kaya hara." },
  { nama: "Kardus", kategori: "daur-ulang", bentuk3d: "kardus", warna: "#c4935a", penjelasan: "Kardus kering bisa dilebur menjadi bubur kertas. Lepas selotipnya dan lipat supaya hemat tempat." },
  { nama: "Baterai bekas", kategori: "b3", bentuk3d: "baterai", warna: "#2c3a44", penjelasan: "Baterai mengandung logam berat dan zat kimia yang bisa bocor. Kumpulkan terpisah dari sampah lain." },
  { nama: "Tisu bekas", kategori: "residu", bentuk3d: "tisu", warna: "#f7f7f2", penjelasan: "Serat tisu sudah pendek dan tisu bekas biasanya kotor, sehingga sulit didaur ulang." },
  { nama: "Kaleng minuman", kategori: "daur-ulang", bentuk3d: "kaleng", warna: "#d8483a", penjelasan: "Aluminium bisa dilebur berkali-kali. Mendaur ulangnya jauh lebih hemat energi daripada membuat dari bijih baru." },
  { nama: "Daun kering", kategori: "organik", bentuk3d: "daun", warna: "#c46f2c", penjelasan: "Daun kering adalah bahan cokelat yang menyeimbangkan kompos. Jangan dibakar karena asapnya mencemari udara." },
  { nama: "Lampu neon bekas", kategori: "b3", bentuk3d: "neon", warna: "#f3f8f7", penjelasan: "Lampu neon mengandung sedikit uap merkuri. Jaga agar tidak pecah, lalu serahkan ke tempat pengumpulan B3." },
  { nama: "Popok sekali pakai", kategori: "residu", bentuk3d: "popok", warna: "#ffffff", penjelasan: "Popok terdiri dari plastik, gel, dan kotoran yang menyatu. Bersihkan isinya, bungkus rapat, lalu buang ke residu." },
  { nama: "Koran bekas", kategori: "daur-ulang", bentuk3d: "koran", warna: "#ece8dc", penjelasan: "Koran yang kering dan bersih laku di bank sampah. Ikat supaya rapi sebelum disetor." }
];

export const WASTE_BADGES = [
  { minimal: 0, nama: "Pemula Hijau", pesan: "Langkah awal yang bagus. Baca lagi kartu kategori di atas, lalu coba sekali lagi." },
  { minimal: 50, nama: "Penjaga Lingkungan", pesan: "Kamu sudah paham dasarnya. Tinggal beberapa jenis sampah yang perlu diingat." },
  { minimal: 80, nama: "Master Pilah Sampah", pesan: "Kamu siap mengajari orang rumah cara memilah sampah yang benar." }
];

export const CLEAN_GUIDES = [
  {
    judul: "Rumah dan saluran air",
    isi: "Selokan yang tersumbat adalah penyebab umum genangan di permukiman. Air yang menggenang juga menjadi tempat nyamuk bertelur. Membersihkan sedikit tetapi rutin jauh lebih ringan daripada menunggu banjir datang.",
    langkah: ["Pasang saringan di lubang pembuangan dapur dan kamar mandi.", "Angkat daun dan sampah dari selokan depan rumah setiap minggu.", "Simpan minyak jelantah di botol, jangan dituang ke wastafel."]
  },
  {
    judul: "Kurangi plastik sekali pakai",
    isi: "Kantong, sedotan, dan gelas plastik sering dipakai hanya beberapa menit, padahal bahannya bertahan sangat lama di alam. Plastik yang terurai menjadi serpihan kecil disebut mikroplastik dan bisa masuk ke rantai makanan. Cara paling ampuh adalah mengurangi sejak awal.",
    langkah: ["Simpan satu tas kain lipat di dalam tas sekolah.", "Bawa botol minum dan kotak makan sendiri.", "Pilih produk isi ulang atau kemasan besar daripada saset."]
  },
  {
    judul: "Sungai dan tanaman",
    isi: "Akar tanaman di tepi sungai menahan tanah agar tidak longsor dan menyaring kotoran sebelum masuk ke air. Sungai yang bersih menjadi sumber air, rumah bagi ikan, sekaligus pengendali banjir. Merawatnya bisa dimulai dari lingkungan RT.",
    langkah: ["Ajak teman mengadakan bersih sungai sebulan sekali.", "Tanam bambu, vetiver, atau pohon lokal di tepi sungai.", "Laporkan pembuangan limbah liar ke kelurahan atau dinas lingkungan hidup."]
  },
  {
    judul: "Membuat kompos",
    isi: "Sisa makanan adalah bagian terbesar sampah di Indonesia, sekitar 39 persen pada 2024 menurut data SIPSN. Jika menumpuk di TPA, sampah ini menghasilkan gas metana. Di rumah, bahan yang sama bisa berubah menjadi pupuk dalam beberapa minggu.",
    langkah: ["Siapkan ember berlubang, lalu isi dasarnya dengan daun kering atau tanah.", "Masukkan sisa dapur, lalu tutup dengan bahan cokelat sekitar dua kali lebih banyak.", "Aduk setiap minggu dan jaga tetap lembap. Kompos siap saat warnanya gelap dan berbau tanah."]
  },
  {
    judul: "Daur ulang plastik",
    isi: "Tidak semua plastik sama. Angka di dalam segitiga pada kemasan menunjukkan jenis bahannya. PET (1), HDPE (2), dan PP (5) paling mudah diterima pengepul, sedangkan kemasan berlapis aluminium sulit diolah.",
    langkah: ["Cek angka di dasar kemasan dan kelompokkan jenis yang sama.", "Bilas sisa isinya, keringkan, lalu lepas tutup dan labelnya.", "Setor ke bank sampah atau pakai lagi sebagai pot dan wadah."]
  },
  {
    judul: "Mengenal bank sampah",
    isi: "Bank sampah bekerja seperti tabungan. Warga menyetor sampah yang sudah dipilah, petugas menimbang, lalu nilainya dicatat sebagai saldo. Pada 2023 tercatat hampir 17 ribu unit bank sampah di Indonesia, jadi kemungkinan ada satu di dekat rumahmu.",
    langkah: ["Tanyakan lokasi bank sampah terdekat ke pengurus RT atau kelurahan.", "Daftar sebagai nasabah dan minta daftar jenis sampah yang diterima.", "Setor secara berkala dalam keadaan bersih, kering, dan terpilah."]
  }
];
