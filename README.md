# 💊 MediCare - Pusat Informasi Obat & Kesehatan Warga

Aplikasi web offline untuk membantu masyarakat mengenali obat umum, menjaga pola hidup sehat, dan meningkatkan kesadaran kesehatan tanpa perlu internet atau akun.

## 🌟 Fitur Utama

### 🔍 1. Pencarian Informasi Obat
- Database obat-obatan umum lengkap dengan informasi dosis, fungsi, dan peringatan
- Filter berdasarkan kategori (Analgesik, Antibiotik, Vitamin, dll.)
- Detail lengkap setiap obat termasuk efek samping dan kontraindikasi
- Pencarian real-time dengan debounce

### ⏰ 2. Pengingat Minum Obat (Offline Timer)
- Atur jadwal minum obat dengan frekuensi custom (4, 6, 8, 12, 24 jam)
- Notifikasi browser dan modal popup
- Timer berjalan di background meski tab tidak aktif
- Data tersimpan di localStorage
- Export/Import data pengingat

### 📚 3. Artikel Kesehatan Singkat
- Artikel tentang pola hidup sehat, gizi, pertolongan pertama
- Filter berdasarkan kategori
- Load more artikel dengan animasi
- Sistem bookmark dan riwayat baca
- Artikel acak untuk eksplorasi

### 💡 4. Tips Kesehatan Harian
- Tips kesehatan yang berganti setiap hari
- 30+ tips unik tentang berbagai aspek kesehatan
- Animasi fade-in yang menarik

### 🎨 5. Multi-Tema
- **Light Theme**: Tema terang default
- **Dark Theme**: Tema gelap untuk penggunaan malam
- **Blue Theme**: Tema biru lembut
- **Green Theme**: Tema hijau herbal
- Transisi smooth antar tema

### 📊 6. Statistik Penggunaan
- Tracking penggunaan fitur pencarian obat
- Statistik pengingat yang dibuat
- Riwayat artikel yang dibaca
- Data tersimpan lokal tanpa kirim ke server

## 🛠️ Teknologi yang Digunakan

- **HTML5**: Struktur semantic dan modern
- **CSS3**: Custom properties, animations, responsive design
- **Vanilla JavaScript**: ES6+, Async/Await, Local Storage
- **Bootstrap 5.3.2**: UI components dan responsive grid
- **Chart.js 4.4.0**: Untuk statistik (opsional)

## 📁 Struktur Proyek

```
/medicare
├── index.html              # Halaman utama
├── obat.html              # Halaman pencarian obat
├── artikel.html           # Halaman artikel kesehatan
├── pengingat.html         # Halaman pengingat obat
├── /assets
│   └── /css
│       └── style.css      # Styling utama dengan sistem tema
├── /js
│   ├── data.js          # **SEMUA DATA EMBEDDED** (obat, tips, artikel)
│   ├── main.js          # JavaScript utama (tema, utils)
│   ├── obat.js          # Logika pencarian obat
│   ├── pengingat.js     # Logika timer pengingat
│   └── artikel.js       # Load artikel dan filter
├── /data
│   ├── obat.json        # ⚠️ TIDAK DIPAKAI (data sudah di data.js)
│   ├── artikel.json     # ⚠️ TIDAK DIPAKAI (data sudah di data.js)
│   └── tips.json        # ⚠️ TIDAK DIPAKAI (data sudah di data.js)
├── /lib
│   ├── bootstrap.min.css
│   ├── bootstrap.bundle.min.js
│   └── chart.min.js
└── README.md
```

## 🚀 Cara Menjalankan

### ✨ **SUPER MUDAH - Tanpa Terminal/Server!**

1. **Download atau clone** proyek ini
2. **Langsung double-click** file `index.html` 
3. **Aplikasi langsung jalan** di browser!

### 🎯 **Keunggulan Offline-First:**
- ✅ **Tidak perlu internet** - 100% offline
- ✅ **Tidak perlu server** - langsung buka HTML
- ✅ **Tidak perlu terminal** - cocok untuk lomba
- ✅ **Data embedded** - semua data sudah di dalam JavaScript
- ✅ **Portabel** - tinggal copy folder, langsung jalan

## 🎯 Target Pengguna

- **Masyarakat umum** yang ingin informasi obat cepat
- **Keluarga** yang perlu mengatur jadwal minum obat
- **Lansia** yang membutuhkan pengingat rutin
- **Mahasiswa kesehatan** untuk referensi belajar
- **Daerah dengan internet terbatas** (offline-first design)

## ✨ Fitur Unggulan

### 🔐 Privacy & Security
- **100% Offline**: Tidak ada data yang dikirim ke server
- **Local Storage**: Semua data tersimpan di perangkat pengguna
- **No Login**: Tidak perlu akun atau registrasi

### 📱 Responsive Design
- **Mobile First**: Optimized untuk smartphone
- **Touch Friendly**: Button dan input area yang mudah disentuh
- **PWA Ready**: Bisa diinstall seperti aplikasi native

### ♿ Accessibility
- **Keyboard Navigation**: Semua fitur bisa diakses via keyboard
- **Screen Reader Friendly**: Semantic HTML dan ARIA labels
- **High Contrast**: Tema yang mudah dibaca

### 🎨 User Experience
- **Smooth Animations**: Transisi halus antar elemen
- **Loading States**: Feedback visual saat memuat data
- **Error Handling**: Pesan error yang informatif
- **Keyboard Shortcuts**: Shortcut untuk aksi cepat

## 🧪 Testing & Browser Support

### Browser yang Didukung
- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+

### Fitur Progressive Enhancement
- ✅ JavaScript disabled: Konten tetap bisa dibaca
- ✅ Offline mode: Aplikasi tetap berfungsi tanpa internet
- ✅ Low bandwidth: Minimal external resources

## 🔧 Kustomisasi

### Menambah Data Obat
Edit file `data/obat.json`:
```json
{
  "id": 13,
  "nama": "Nama Obat Baru",
  "kategori": "analgesik",
  "fungsi": "Deskripsi fungsi obat",
  "dosis": "Informasi dosis",
  "peringatan": "Peringatan penting",
  "efek_samping": "Efek samping yang mungkin",
  "kontraindikasi": "Kondisi yang tidak boleh"
}
```

### Menambah Artikel Baru
Edit file `data/artikel.json`:
```json
{
  "id": 7,
  "judul": "Judul Artikel Baru",
  "kategori": "pola-hidup",
  "icon": "🌟",
  "ringkasan": "Ringkasan artikel",
  "tanggal": "2024-01-20",
  "durasi_baca": "5 menit",
  "konten": "<h4>Konten HTML artikel</h4><p>Paragraf artikel...</p>"
}
```

### Kustomisasi Tema
Edit CSS variables di `assets/css/style.css`:
```css
:root {
  --bg-primary: #ffffff;
  --theme-primary: #0d6efd;
  /* Warna lainnya... */
}
```

## 📈 Roadmap Pengembangan

### Version 2.0 (Planned)
- [ ] Export data ke PDF
- [ ] Grafik statistik dengan Chart.js
- [ ] Fitur backup/restore data
- [ ] Notifikasi push
- [ ] Integrasi dengan kalender

### Version 3.0 (Future)
- [ ] Offline-first PWA
- [ ] Sync antar device
- [ ] AI-powered drug interaction checker
- [ ] Multi-language support

## 🤝 Kontribusi

Proyek ini dibuat untuk lomba dan pembelajaran. Kontribusi sangat diterima:

1. **Bug Report**: Laporkan bug via Issues
2. **Feature Request**: Saran fitur baru
3. **Code Contribution**: Pull request untuk perbaikan
4. **Documentation**: Perbaikan dokumentasi

## 📄 License

MIT License - Bebas digunakan untuk tujuan pendidikan dan non-komersial.

## 👨‍💻 Developer

Dibuat dengan ❤️ untuk meningkatkan kesadaran kesehatan masyarakat Indonesia.

**Tech Stack**: HTML5, CSS3, Vanilla JavaScript, Bootstrap 5
**Development Time**: Dibuat secara bertahap untuk pembelajaran
**Target**: Lomba aplikasi kesehatan
