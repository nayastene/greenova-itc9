export const ENERGIES = [
  {
    id: "surya",
    nama: "Surya",
    tagline: "Panel surya menangkap cahaya matahari dan mengubahnya langsung menjadi listrik, tanpa mesin yang berputar.",
    kontrol: {
      label: "Intensitas cahaya",
      satuan: "W/m²",
      min: 0,
      max: 1000,
      langkah: 10,
      awal: 800,
      hitung: (nilai) => nilai / 1000,
      catatan: (nilai) => {
        if (nilai < 50) return "Malam hari. Panel berhenti menghasilkan listrik.";
        if (nilai < 400) return "Langit mendung. Panel tetap bekerja, tetapi hasilnya turun.";
        return "Langit cerah. Makin kuat cahayanya, makin besar arus dari panel.";
      }
    },
    alurKerja: [
      { judul: "Cahaya tiba", teks: "Cahaya matahari membawa energi dalam paket kecil bernama foton." },
      { judul: "Elektron bergerak", teks: "Foton mengenai sel silikon dan mendorong elektron sehingga timbul arus searah (DC)." },
      { judul: "Arus diubah", teks: "Inverter mengubah arus DC menjadi arus bolak-balik (AC)." },
      { judul: "Listrik dipakai", teks: "Arus AC menyalakan alat di rumah. Kelebihannya bisa disimpan di baterai." }
    ],
    kelebihan: ["Tidak memakai bahan bakar dan tidak berisik", "Bisa dipasang di atap, lahan, sampai permukaan waduk", "Perawatannya ringan karena tidak ada bagian yang berputar"],
    tantangan: ["Produksi turun saat mendung dan nol pada malam hari", "Perlu baterai atau jaringan listrik sebagai cadangan", "Butuh permukaan yang luas untuk daya besar"],
    faktaMenarik: "Panel surya justru sedikit kurang efisien saat terlalu panas. Yang dibutuhkan panel adalah cahaya, bukan suhu tinggi.",
    contohIndonesia: "PLTS Terapung Cirata di Jawa Barat berkapasitas 192 MWp dan diresmikan pada November 2023. Potensi surya Indonesia sekitar 3.294 GW, yang terbesar di antara sumber energi terbarukan lain.",
    ketersediaan: "Melimpah pada siang hari",
    skala: "Atap rumah sampai pembangkit besar",
    biayaAwal: "Sedang dan terus menurun",
    tantanganUtama: "Cuaca dan malam hari"
  },
  {
    id: "angin",
    nama: "Angin",
    tagline: "Bilah turbin menangkap gerak angin, lalu generator di kepala turbin mengubah putaran menjadi listrik.",
    kontrol: {
      label: "Kecepatan angin",
      satuan: "m/s",
      min: 0,
      max: 30,
      langkah: 0.5,
      awal: 10,
      hitung: (nilai) => {
        if (nilai < 3 || nilai > 25) return 0;
        return Math.min((nilai ** 3 - 27) / (12 ** 3 - 27), 1);
      },
      catatan: (nilai) => {
        if (nilai < 3) return "Angin terlalu pelan. Turbin umumnya mulai berputar di sekitar 3 m/s.";
        if (nilai > 25) return "Angin terlalu kencang. Turbin dihentikan supaya tidak rusak.";
        if (nilai >= 12) return "Daya maksimum tercapai. Sudut bilah diatur agar putaran tetap aman.";
        return "Kenaikan sedikit saja sangat terasa, karena daya angin sebanding dengan pangkat tiga kecepatannya.";
      }
    },
    alurKerja: [
      { judul: "Angin mendorong", teks: "Bentuk bilah membuat gaya angkat, mirip sayap pesawat, sehingga rotor berputar." },
      { judul: "Putaran dipercepat", teks: "Gearbox mengubah putaran pelan rotor menjadi putaran cepat." },
      { judul: "Generator bekerja", teks: "Magnet dan kumparan di generator mengubah putaran menjadi listrik." },
      { judul: "Tegangan dinaikkan", teks: "Trafo menaikkan tegangan agar listrik bisa dikirim jauh." }
    ],
    kelebihan: ["Tidak menghasilkan emisi saat beroperasi", "Lahan di bawah turbin tetap bisa dipakai bertani atau beternak", "Bisa menghasilkan listrik siang dan malam"],
    tantangan: ["Hanya cocok di lokasi dengan angin yang cukup stabil", "Kecepatan angin berubah-ubah sepanjang hari", "Perlu kajian suara, pemandangan, dan jalur terbang burung"],
    faktaMenarik: "Jika kecepatan angin naik dua kali lipat, energi yang dibawanya naik delapan kali lipat.",
    contohIndonesia: "PLTB Sidrap di Sulawesi Selatan berkapasitas 75 MW. Potensi angin Indonesia sekitar 155 GW, terutama di daerah pesisir dan perbukitan yang terbuka.",
    ketersediaan: "Tergantung lokasi dan musim",
    skala: "Menengah sampai besar",
    biayaAwal: "Tinggi",
    tantanganUtama: "Angin berubah-ubah"
  },
  {
    id: "hidro",
    nama: "Hidro",
    tagline: "Air yang jatuh dari tempat tinggi memutar turbin. Makin tinggi dan makin deras airnya, makin besar listriknya.",
    kontrol: {
      label: "Debit air",
      satuan: "m³/detik",
      min: 0,
      max: 100,
      langkah: 1,
      awal: 70,
      hitung: (nilai) => nilai / 100,
      catatan: (nilai) => {
        if (nilai < 5) return "Pintu air hampir tertutup. Turbin berhenti berputar.";
        if (nilai < 45) return "Debit kecil, misalnya saat kemarau. Listrik yang dihasilkan berkurang.";
        return "Air mengalir deras lewat pipa pesat dan mendorong sudu turbin.";
      }
    },
    alurKerja: [
      { judul: "Air ditampung", teks: "Bendungan menahan air sehingga energi potensialnya tersimpan." },
      { judul: "Air meluncur", teks: "Air turun lewat pipa pesat, energi potensial berubah menjadi energi gerak." },
      { judul: "Turbin berputar", teks: "Aliran air mendorong sudu turbin yang terhubung ke generator." },
      { judul: "Air kembali", teks: "Air keluar ke sungai, sedangkan listrik dikirim ke jaringan." }
    ],
    kelebihan: ["Daya stabil dan bisa diatur lewat pintu air", "Umur pembangkit panjang, bisa puluhan tahun", "Waduk juga berguna untuk irigasi dan pengendali banjir"],
    tantangan: ["Bendungan besar mengubah aliran sungai dan habitat ikan", "Pembangunan waduk bisa memindahkan permukiman", "Produksi turun saat kemarau panjang"],
    faktaMenarik: "Pembangkit mikrohidro bisa memakai sungai kecil tanpa bendungan besar, sehingga cocok untuk desa terpencil.",
    contohIndonesia: "PLTA Cirata di Jawa Barat berkapasitas sekitar 1.008 MW. Potensi hidro Indonesia sekitar 95 GW dan tersebar di banyak daerah pegunungan.",
    ketersediaan: "Perlu sungai dan beda ketinggian",
    skala: "Mikrohidro desa sampai bendungan besar",
    biayaAwal: "Tinggi, biaya operasi rendah",
    tantanganUtama: "Dampak pada ekosistem sungai"
  },
  {
    id: "biomassa",
    nama: "Biomassa",
    tagline: "Sisa pertanian, kayu, dan sampah organik diolah menjadi panas, lalu panasnya dipakai untuk membuat listrik.",
    kontrol: {
      label: "Pasokan bahan baku",
      satuan: "ton/jam",
      min: 0,
      max: 20,
      langkah: 0.5,
      awal: 14,
      hitung: (nilai) => nilai / 20,
      catatan: (nilai) => {
        if (nilai < 1) return "Tidak ada bahan baku. Tungku padam dan turbin berhenti.";
        if (nilai < 9) return "Pasokan sedikit, misalnya di luar musim panen. Uapnya tidak banyak.";
        return "Pasokan lancar. Tungku panas dan uap cukup untuk memutar turbin.";
      }
    },
    alurKerja: [
      { judul: "Bahan dikumpulkan", teks: "Sekam padi, serpihan kayu, atau ampas tebu dikeringkan lalu disimpan." },
      { judul: "Bahan dibakar", teks: "Ban berjalan membawa bahan ke tungku untuk memanaskan air di ketel." },
      { judul: "Uap memutar turbin", teks: "Air mendidih menjadi uap bertekanan yang memutar turbin." },
      { judul: "Listrik dan abu", teks: "Generator membuat listrik. Gas buang disaring dan abunya dikelola." }
    ],
    kelebihan: ["Memanfaatkan sisa pertanian yang sering terbuang", "Bisa menyala kapan pun selama bahan bakunya ada", "Menambah penghasilan daerah pertanian"],
    tantangan: ["Pasokan bahan baku harus terus terjaga", "Asap dan abu wajib disaring dan dikelola", "Bisa merusak hutan jika bahan bakunya tidak lestari"],
    faktaMenarik: "Kotoran ternak dan sisa makanan juga bisa menjadi energi lewat biogas, yaitu gas dari proses pembusukan tanpa udara.",
    contohIndonesia: "PLTSa Benowo di Surabaya mengolah sekitar 1.000 ton sampah per hari dengan gasifikasi berkapasitas sekitar 9 MW. Potensi bioenergi Indonesia sekitar 57 GW.",
    ketersediaan: "Ada di daerah pertanian dan perkotaan",
    skala: "Kecil sampai menengah",
    biayaAwal: "Sedang",
    tantanganUtama: "Pasokan bahan dan emisi pembakaran"
  },
  {
    id: "geotermal",
    nama: "Geotermal",
    tagline: "Panas dari dalam bumi menghasilkan uap alami yang dipakai untuk memutar turbin sepanjang hari.",
    kontrol: {
      label: "Laju uap",
      satuan: "ton/jam",
      min: 0,
      max: 400,
      langkah: 5,
      awal: 280,
      hitung: (nilai) => nilai / 400,
      catatan: (nilai) => {
        if (nilai < 20) return "Katup sumur ditutup, misalnya saat perawatan. Turbin berhenti.";
        if (nilai < 180) return "Uap yang keluar sedikit. Putaran turbin melambat.";
        return "Uap mengalir stabil siang dan malam, tidak bergantung pada cuaca.";
      }
    },
    alurKerja: [
      { judul: "Bumi memanaskan air", teks: "Batuan panas di dekat magma memanaskan air yang terperangkap di bawah tanah." },
      { judul: "Uap naik", teks: "Sumur produksi mengalirkan uap dan air panas ke permukaan." },
      { judul: "Turbin berputar", teks: "Uap dipisahkan dari air, lalu dipakai memutar turbin dan generator." },
      { judul: "Air dikembalikan", teks: "Uap didinginkan menjadi air dan disuntikkan lagi ke dalam bumi." }
    ],
    kelebihan: ["Beroperasi siang dan malam tanpa tergantung cuaca", "Lahan di permukaan relatif kecil untuk daya yang besar", "Emisinya jauh lebih rendah dari pembangkit batu bara"],
    tantangan: ["Biaya pengeboran dan eksplorasi sangat besar", "Lokasinya sering berada di kawasan hutan pegunungan", "Perlu pemantauan gas dan kestabilan tanah"],
    faktaMenarik: "Indonesia berada di Cincin Api Pasifik. Letak ini yang membuat banyak daerah kita kaya panas bumi.",
    contohIndonesia: "PLTP Kamojang di Jawa Barat adalah pembangkit panas bumi pertama di Indonesia dan diresmikan pada 1983. Potensi panas bumi Indonesia sekitar 24 GW.",
    ketersediaan: "Daerah vulkanik",
    skala: "Menengah sampai besar",
    biayaAwal: "Sangat tinggi di tahap pengeboran",
    tantanganUtama: "Biaya dan risiko pengeboran"
  }
];
