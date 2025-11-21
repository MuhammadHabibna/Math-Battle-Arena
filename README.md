# 🎮 Math Battle Arena

![Math Battle Arena](https://img.shields.io/badge/Game-Math%20Battle-blue)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

**Math Battle Arena** adalah game edukasi matematika interaktif yang menantang kamu untuk menyelesaikan soal matematika dalam dua mode permainan yang seru!

## ✨ Fitur Utama

### 🎯 Dua Mode Permainan

#### ⚔️ **Tug of War** (Tarik Tambang)
- Bertarung melawan CPU dalam pertarungan matematika
- Setiap jawaban benar menarik tali ke arah kamu
- CPU akan menarik tali jika kamu tidak menjawab dalam waktu tertentu
- Sistem combo untuk poin bonus
- 3 tingkat kesulitan dengan kecepatan CPU berbeda

#### ⏱️ **Time Attack**
- Selesaikan sebanyak mungkin soal dalam 90 detik
- Tidak ada penalti untuk jawaban salah
- Sistema combo untuk multiplier poin
- Raih skor setinggi-tingginya!

### 🎨 Fitur Premium

- **Sistem Combo** - Dapatkan multiplier hingga 3x untuk jawaban berturut-turut
- **Fever Mode** - Aktif saat combo tinggi dengan efek visual spesial
- **Animasi Halus** - Character animation, shake effect, floating text
- **Sound Effects** - Synthesized audio untuk feedback interaktif
- **Responsive Design** - Tampilan optimal di desktop dan mobile
- **Timer Visual** - Countdown ring untuk CPU turn
- **3 Tingkat Kesulitan**:
  - **Easy** - CPU pull setiap 5 detik
  - **Hard** - CPU pull setiap 4 detik
  - **Expert** - CPU pull setiap 3 detik

## 🚀 Cara Memulai

### Instalasi

1. Clone repository ini:
```bash
git clone https://github.com/username/math-battle-arena.git
cd math-battle-arena
```

2. Buka file `index.html` di browser favorit kamu

**Atau** gunakan live server:
```bash
# Menggunakan Python
python -m http.server 8000

# Menggunakan Node.js (http-server)
npx http-server

# Menggunakan Live Server (VS Code Extension)
# Klik kanan pada index.html -> Open with Live Server
```

3. Buka browser dan akses `http://localhost:8000`

### Cara Bermain

1. **Pilih Mode Permainan** - Tug of War atau Time Attack
2. **Pilih Kesulitan** - Easy, Hard, atau Expert
3. **Jawab Soal Matematika** - Ketik jawabanmu dan tekan Enter atau klik "PULL!"
4. **Raih Kemenangan!**
   - Tug of War: Tarik tali sampai skor 100
   - Time Attack: Raih skor tertinggi dalam 90 detik

## 📁 Struktur Project

```
math-battle-arena/
├── index.html          # Struktur HTML utama
├── style.css           # Styling dan animasi
├── script.js           # Game logic dan interaksi
└── README.md           # Dokumentasi ini
```

## 🎮 Mekanik Game

### Tug of War
- **Poin per Jawaban Benar**: 3 poin (9 dengan combo 3x)
- **Poin CPU Pull**: -3 poin
- **Win Condition**: Skor mencapai 100
- **Lose Condition**: Skor turun ke 0

### Time Attack  
- **Durasi**: 90 detik
- **Base Points**: 10 poin per jawaban benar
- **Combo Multiplier**:
  - 2 jawaban berturut: 2x multiplier
  - 5+ jawaban berturut: 3x multiplier

### Operasi Matematika
Game menggunakan operasi dasar matematika:
- ➕ Penjumlahan
- ➖ Pengurangan
- ✖️ Perkalian
- ➗ Pembagian (hasil selalu bilangan bulat)

## 🎨 Teknologi

- **HTML5** - Struktur markup
- **CSS3** - Styling dengan:
  - CSS Variables
  - Flexbox & Grid Layout
  - CSS Animations & Transitions
  - Backdrop Filter & Gradients
- **Vanilla JavaScript** - Game logic
- **Web Audio API** - Sound effects synthesis

## 🌟 Highlights

- ✅ **Zero Dependencies** - Pure HTML, CSS, dan JavaScript
- ✅ **Offline Ready** - Tidak memerlukan koneksi internet
- ✅ **Modern UI** - Glassmorphism, gradients, dan animasi smooth
- ✅ **Responsive** - Works on desktop dan mobile
- ✅ **Educational** - Meningkatkan kemampuan mental math

## 🎯 Browser Support

- ✅ Chrome/Edge (Recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Opera

## 📝 Lisensi

Projek ini bebas digunakan untuk keperluan edukasi dan personal.

## 👨‍💻 Contributing

Pull requests are welcome! Untuk perubahan major, silakan buka issue terlebih dahulu untuk diskusi.

## 🐛 Menemukan Bug?

Silakan buat issue di GitHub repository dengan detail:
1. Deskripsi bug
2. Langkah untuk reproduce
3. Browser dan OS yang digunakan
4. Screenshot (jika ada)

## 📧 Kontak

Untuk pertanyaan atau saran, silakan buka issue di repository ini.

---

**Enjoy the game! 🎮🎯**

Made with ❤️ for math education
