# Pencarian Transaksi Kedai Kopi dengan Linear Search Iteratif vs Binary Search Rekursif

> Tugas Besar Analisis Kompleksitas Algoritma · Kelas SS1SE-08-REG-01 · Gasal 2025/2026
> Nomor studi kasus (Bank Soal Tugas Besar): **33**

## 1. Judul
Pencarian Transaksi Kedai Kopi berdasarkan `transaction_id` dengan Linear Search (iteratif) vs Binary Search (rekursif).

## 2. Anggota Kelompok
Kelompok: **King Frydan Kompa Kompa**

| NIM | Nama Lengkap | Kontribusi |
|---|---|---|
| 108082500003 | Muhammad Farras Ramadhan | Pembaca CSV, sampling, dan merge sort buatan sendiri (`src/data.js`) |
| 108082500004 | Haikal Ammar Waluya | Tampilan halaman, tombol cari, tabel, dan grafik (`src/index.html` dan `src/ui.js`) |
| 108082500012 | Frydan Yodha Pratama | Ketua kelompok, repositori, README, pengukuran running time (`src/pengukuran.js`), analisis T(n), dan mini ADR |
| 108082530003 | Fatih Abdurrahman Didar | Algoritma pencarian (`linearSearch`, `binarySearchRekursif`) dan pola Strategy (`STRATEGI`) di `src/algoritma.js` |

### Catatan Tugas: Fatih (Algoritma Pencarian & Pola Strategy)
Pada file `src/algoritma.js`, saya mengimplementasikan dua algoritma pencarian transaksi berdasarkan `transaction_id`, yaitu `linearSearch` (iteratif) dan `binarySearchRekursif` (rekursif), yang sama-sama mengembalikan `{ indeks, langkah }`. `linearSearch` memeriksa elemen secara berurutan dari indeks awal hingga akhir tanpa memerlukan data terurut, dengan kompleksitas *best case* O(1) serta *average* dan *worst case* O(n). `binarySearchRekursif` mensyaratkan data sudah terurut menaik dan membagi ruang pencarian menjadi dua memakai indeks `kiri` dan `kanan` tanpa menyalin array, sehingga mencapai kompleksitas *best case* O(1) serta *average* dan *worst case* O(log n). Kedua algoritma dibungkus menggunakan pola *Strategy* melalui objek global `STRATEGI` (`linear` dan `binary`), agar `ui.js` dan `pengukuran.js` dapat memilih atau mengganti algoritma pencarian secara dinamis tanpa mengubah kode pemanggilnya.

## 3. Deskripsi Studi Kasus
Aplikasi Point-of-Sale (POS) sebuah kedai kopi menyimpan sekitar 149.000 transaksi. Pemilik kedai ingin mencari sebuah transaksi berdasarkan `transaction_id` supaya detail transaksi bisa ditelusuri dengan cepat saat ada komplain pelanggan.

**Dataset:** Coffee Shop Sales (Maven Roasters), sumber Kaggle. Berisi 149.116 transaksi dengan `transaction_id` unik (rentang 1 sampai 149.456) yang sudah terurut menaik. Kolom yang dipakai:
- `transaction_id`: kunci pencarian (bilangan bulat)
- `transaction_date`: tanggal transaksi
- `store_location`: lokasi toko

**Fitur aplikasi:**
- Memuat file CSV dataset (pemisah kolom `|` terbaca otomatis).
- Mencari transaksi berdasarkan `transaction_id`, dengan pilihan algoritma (Linear Search atau Binary Search) lewat dropdown.
- Menampilkan detail transaksi dan jumlah perbandingan yang dilakukan.
- Mengukur running time Linear Search, Binary Search, atau keduanya untuk 6 ukuran data (n = 100 sampai 1.000) pada skenario best, average, dan worst, lalu menampilkan tabel dan grafik per skenario.

## 4. Deskripsi Dua Algoritma

### 4.1 Versi Iteratif: Linear Search
Memeriksa `transaction_id` dari indeks pertama sampai terakhir dengan perulangan `for` dan berhenti begitu data ditemukan. Tidak memerlukan data terurut.

```javascript
function linearSearch(data, target) {
  let langkah = 0;
  for (let i = 0; i < data.length; i++) {
    langkah++;
    if (data[i] === target) {
      return { indeks: i, langkah };
    }
  }
  return { indeks: -1, langkah };
}
```

### 4.2 Versi Rekursif: Binary Search
Data harus terurut menaik. Pada setiap langkah, elemen tengah dibandingkan dengan target, lalu separuh data yang tidak mungkin berisi target dibuang. Pembagian memakai indeks `kiri` dan `kanan`, tanpa menyalin array. Jumlah perbandingan (`langkah`) dibawa lewat parameter pada tiap pemanggilan rekursif.

- **Base case 1:** `kiri > kanan`, data tidak ada (kembalikan indeks -1).
- **Base case 2:** elemen tengah sama dengan target, data ketemu (kembalikan indeks tengah).
- **Recursive case:** target lebih kecil dari elemen tengah, cari di separuh kiri; jika lebih besar, cari di separuh kanan.

```javascript
function binarySearchRekursif(data, target, kiri = 0, kanan = data.length - 1, langkah = 0) {
  if (kiri > kanan) {
    return { indeks: -1, langkah };
  }

  const tengah = Math.floor((kiri + kanan) / 2);
  langkah++;

  if (data[tengah] === target) {
    return { indeks: tengah, langkah };
  }
  if (target < data[tengah]) {
    return binarySearchRekursif(data, target, kiri, tengah - 1, langkah);
  }
  return binarySearchRekursif(data, target, tengah + 1, kanan, langkah);
}
```

### 4.3 Pola Strategy
Kedua algoritma punya kontrak yang sama, yaitu `cari(data, target)` yang mengembalikan `{ indeks, langkah }`, dan didaftarkan di objek `STRATEGI`. Kode pemanggil (tampilan dan pengukuran) cukup memilih kunci `"linear"` atau `"binary"` tanpa mengubah kodenya.

```javascript
const STRATEGI = {
  linear: {
    nama: "Linear Search (iteratif)",
    cari: (data, target) => linearSearch(data, target),
  },
  binary: {
    nama: "Binary Search (rekursif)",
    cari: (data, target) => binarySearchRekursif(data, target),
  },
};
```

### 4.4 Alasan Pemilihan
Pencarian berdasarkan `transaction_id` adalah kebutuhan nyata pada POS. Dua algoritma ini mewakili dua ujung: Linear Search sederhana dan tidak butuh data terurut, tetapi waktunya naik lurus mengikuti jumlah transaksi (O(n)); Binary Search jauh lebih cepat (O(log n)) tetapi butuh data terurut dan kode rekursif yang lebih rapi. Perbandingan keduanya memperlihatkan perbedaan kelas kompleksitas yang jelas pada grafik, dan memunculkan pertanyaan teknis yang nyata: apakah biaya mengurutkan data di depan sepadan dengan kecepatan pencarian (dibahas di mini ADR, bagian 9.1).

## 5. Cara Menjalankan Aplikasi
```bash
git clone https://github.com/jezettx/tubes-aka-pencarian-transaksi.git
cd tubes-aka-pencarian-transaksi/src
# buka index.html di browser (atau pakai ekstensi Live Server di VS Code)
```
1. Unduh dataset Coffee Shop Sales (Maven Roasters) dari Kaggle dalam format CSV.
2. Buka `src/index.html`, klik **Pilih File**, lalu pilih file CSV. Tulisan "Dataset dimuat" menandakan data siap.
3. Untuk mencari transaksi: pilih algoritma, isi `transaction_id`, klik **Cari**.
4. Untuk mengukur: klik **Ukur Linear**, **Ukur Binary**, atau **Ukur keduanya**. Tabel dan tiga grafik skenario (Worst, Average, Best) muncul otomatis.
5. Klik **Salin semua tabel** untuk menyalin hasil dalam format Markdown, lalu tempel di README. **Bersihkan hasil** mengosongkan semuanya.

Tidak perlu instalasi tambahan, cukup browser. File dataset tidak disimpan di repositori.

## 6. Screenshot Aplikasi

**Tampilan utama** setelah dataset dimuat dan pengukuran dijalankan:

![Tampilan utama](screenshots/tampilan-utama.png)

**Hasil pencarian** `transaction_id` 100000 dengan Linear Search. ID itu berada di indeks ke-99.747 (karena ada nomor id yang loncat), sehingga Linear Search melakukan 99.747 perbandingan:

![Hasil pencarian transaksi](screenshots/hasil-pencarian.png)

## 7. Grafik Perbandingan Running Time

**Cara mengukur:**
- Waktu diukur dengan `performance.now()` hanya pada proses pencarian, bukan pada proses memuat data, mengurutkan, atau menampilkan tabel dan grafik.
- Satu pencarian terlalu cepat untuk diukur sendiri, jadi setiap putaran mengulang pencarian sebanyak 50.000 kali lalu dibagi. Sebelum mengukur, kedua algoritma dipanaskan dan satu putaran pertama tidak dihitung, supaya urutan pengukuran tidak memengaruhi hasil. Setelah itu dilakukan 5 putaran dan diambil yang tercepat. Hasilnya adalah waktu rata-rata **per pencarian dalam mikrodetik (µs)**.
- Data uji diambil dengan sampling acak dari dataset asli, lalu diurutkan dengan merge sort buatan sendiri (tanpa `Array.sort`). Linear dan Binary memakai sampel yang sama, walaupun diukur terpisah.
- Ukuran data: n = 100, 200, 400, 600, 800, 1.000.

**Skenario:**

| Skenario | Linear Search | Binary Search | Alasan |
|---|---|---|---|
| Worst | id yang tidak ada dan lebih besar dari semua id | sama | algoritma harus menghabiskan seluruh langkah |
| Average | 100 id acak yang ada di data | sama | mewakili pencarian sehari-hari |
| Best | data pertama | data di tengah | langsung ketemu pada perbandingan pertama |

### 7.1 Skenario Worst

![Grafik worst case](screenshots/grafik-worst.png)

| n    | Linear (langkah) | Linear (µs) | Binary (langkah) | Binary (µs) |
|------|------------------|-------------|------------------|-------------|
| 100  | 100.0            | 0.0720      | 7.0              | 0.0480      |
| 200  | 200.0            | 0.1360      | 8.0              | 0.0580      |
| 400  | 400.0            | 0.2640      | 9.0              | 0.0620      |
| 600  | 600.0            | 0.3800      | 10.0             | 0.0700      |
| 800  | 800.0            | 0.5080      | 10.0             | 0.0720      |
| 1000 | 1000.0           | 0.6180      | 10.0             | 0.0700      |

### 7.2 Skenario Average

![Grafik average case](screenshots/grafik-average.png)

| n    | Linear (langkah) | Linear (µs) | Binary (langkah) | Binary (µs) |
|------|------------------|-------------|------------------|-------------|
| 100  | 49.6             | 0.0400      | 6.0              | 0.0360      |
| 200  | 97.8             | 0.0720      | 6.9              | 0.0420      |
| 400  | 204.4            | 0.1360      | 7.8              | 0.0500      |
| 600  | 284.9            | 0.1820      | 8.2              | 0.0540      |
| 800  | 400.6            | 0.2560      | 8.8              | 0.0560      |
| 1000 | 532.2            | 0.3340      | 8.9              | 0.0560      |

Langkah Linear mendekati n/2 (sedikit meleset karena sampel acak), sedangkan langkah Binary mendekati log₂ n − 1.

### 7.3 Skenario Best

![Grafik best case](screenshots/grafik-best.png)

| n    | Linear (langkah) | Linear (µs) | Binary (langkah) | Binary (µs) |
|------|------------------|-------------|------------------|-------------|
| 100  | 1.0              | 0.0060      | 1.0              | 0.0080      |
| 200  | 1.0              | 0.0060      | 1.0              | 0.0080      |
| 400  | 1.0              | 0.0060      | 1.0              | 0.0080      |
| 600  | 1.0              | 0.0060      | 1.0              | 0.0080      |
| 800  | 1.0              | 0.0060      | 1.0              | 0.0120      |
| 1000 | 1.0              | 0.0060      | 1.0              | 0.0080      |

Kedua algoritma hanya butuh 1 perbandingan. Waktunya sekitar 0,006 sampai 0,008 µs (6 sampai 8 nanodetik) per pencarian, sudah mendekati batas ketelitian pengukur.

## 8. Tabel Kelas Kompleksitas

| Algoritma | Relasi / Hitungan | Best case | Worst case | Average case | Kelas |
|---|---|---|---|---|---|
| Linear Search (iteratif) | T(n) = c1 + c2(k+1) + c3·k, k = jumlah langkah | O(1) (k = 1) | O(n) (k = n) | O(n) (k ≈ (n+1)/2) | O(n) |
| Binary Search (rekursif) | T(n) = T(n/2) + c, T(1) = c0 | O(1) (ketemu di tengah) | O(log n) | O(log n) | O(log n) |

**Linear Search (iteratif).** Inisialisasi `langkah = 0` dilakukan sekali (c1). Pengecekan kondisi `for` dilakukan k + 1 kali (c2) dan perbandingan `data[i] === target` dilakukan k kali (c3), dengan k adalah jumlah elemen yang diperiksa.
- Best case: target di indeks pertama, k = 1, T(n) = c1 + 2·c2 + c3 = konstanta, jadi O(1).
- Worst case: target tidak ada, k = n, T(n) = c1 + c2(n+1) + c3·n = (c2 + c3)n + (c1 + c2), jadi O(n).
- Average case: jika target ada dan setiap posisi sama mungkin, rata-rata (n+1)/2 perbandingan, T(n) = O(n).

**Binary Search (rekursif), metode substitusi.** Setiap pemanggilan melakukan satu perbandingan (biaya tetap c), lalu memanggil dirinya sendiri pada separuh data:

T(n) = T(n/2) + c
= T(n/4) + c + c = T(n/4) + 2c
= T(n/8) + 3c
= ...
= T(n/2^k) + k·c

Berhenti saat n/2^k = 1, yaitu k = log2 n:

T(n) = T(1) + c·log2 n = c0 + c·log2 n, maka T(n) = O(log n).

Best case terjadi bila target tepat di tengah pada perbandingan pertama, sehingga O(1). Pada worst case, jumlah perbandingan paling banyak ⌊log2 n⌋ + 1.

**Prediksi teori untuk dibandingkan dengan hasil ukur (skenario worst):**

| n | Linear (n perbandingan) | Binary (⌊log2 n⌋ + 1 perbandingan) |
|---|---|---|
| 100 | 100 | 7 |
| 200 | 200 | 8 |
| 400 | 400 | 9 |
| 600 | 600 | 10 |
| 800 | 800 | 10 |
| 1000 | 1000 | 10 |

## 9. Analisis Perbandingan

**Jumlah langkah sesuai teori.** Pada skenario worst, langkah Linear sama dengan n (100, 200, ..., 1000) dan langkah Binary 7, 8, 9, 10, 10, 10, persis sama dengan tabel prediksi di bagian 8. Pada skenario average, langkah Linear mendekati n/2 (49,6 dari 50 untuk n = 100; 532,2 dari 500 untuk n = 1000) dan langkah Binary mendekati log₂ n − 1 (8,9 dari 8,97 untuk n = 1000).

**Bentuk grafik sesuai kelas kompleksitas.** Waktu Linear naik lurus: saat n dua kali lipat dari 200 ke 400 ke 800, waktunya naik 0,1360 → 0,2640 → 0,5080 µs, kira-kira 1,9 kali tiap kali. Ini sesuai O(n). Waktu Binary hampir datar: dari n = 100 ke n = 1000 (10 kali lipat), waktunya hanya naik dari 0,0480 ke 0,0700 µs (sekitar 1,5 kali), sejalan dengan langkahnya yang naik dari 7 ke 10 (sekitar 1,4 kali). Ini sesuai O(log n).

**Mana yang lebih cepat dan kenapa.** Pada worst case n = 1.000, Binary (0,0700 µs) sekitar 8,8 kali lebih cepat dari Linear (0,6180 µs). Selisih langkahnya jauh lebih besar (1.000 banding 10, yaitu 100 kali), tetapi selisih waktunya lebih kecil karena tiap langkah Binary lebih mahal: ada pemanggilan fungsi rekursif dan perhitungan titik tengah. Karena itu pada n = 100 keunggulannya baru sekitar 1,5 kali (0,0720 banding 0,0480 µs), dan selisihnya makin lebar saat n makin besar.

**Average case.** Pada n = 1.000, waktu Linear 0,3340 µs, sekitar 54% dari worst case (0,6180 µs), sesuai perkiraan setengah dari data diperiksa ((n+1)/2). Binary 0,0560 µs, sekitar 6 kali lebih cepat dari Linear.

**Best case.** Kedua algoritma O(1): waktunya tetap (sekitar 0,0060 µs untuk Linear dan 0,0080 µs untuk Binary) dan tidak naik mengikuti n. Binary sedikit lebih lambat karena overhead rekursi. Nilai 0,0120 µs pada n = 800 adalah gangguan pengukuran. Selisih sekecil ini sudah mendekati ketelitian pengukur, sehingga tidak perlu dianggap bermakna.

**Keterbatasan pengukuran.** Angka mutlak bergantung pada komputer dan browser, dan sedikit berubah di tiap pengukuran. Yang bermakna adalah pola dan perbandingannya. Data uji adalah sampel n ≤ 1.000, bukan seluruh 149.116 transaksi.

**Kesimpulan.** Hasil percobaan sesuai teori: Linear Search O(n) dan Binary Search O(log n), dengan keunggulan Binary yang makin jelas pada data yang lebih besar.

### 9.1 Mini ADR: Linear Search atau Binary Search?

**Status:** Diusulkan.

**Konteks:** Aplikasi POS menyimpan sekitar 149.000 transaksi dan perlu mencari transaksi berdasarkan `transaction_id`. Binary Search hanya benar jika data terurut, sehingga biaya mengurutkan data di depan harus dipertimbangkan.

**Pilihan:**
1. Linear Search: tanpa persiapan, tetapi tiap pencarian O(n).
2. Binary Search: data diurutkan sekali di awal (merge sort O(n log n)), lalu tiap pencarian O(log n).

**Pertimbangan biaya total untuk k kali pencarian:**
- Linear: kira-kira k · n / 2 perbandingan.
- Binary: n · log2 n (mengurutkan sekali) + k · log2 n.
- Binary mulai lebih murah ketika k lebih dari sekitar 2 · log2 n. Untuk n ≈ 149.000, log2 n ≈ 17, sehingga titik impasnya sekitar 35 pencarian. Ini perkiraan teori, bukan hasil ukur.
- Pada dataset ini, `transaction_id` sudah terurut menaik dari sumbernya (149.116 id unik), sehingga biaya mengurutkan praktis nol dan Binary unggul sejak pencarian pertama. Contoh pada fitur cari: id 100000 butuh 99.747 perbandingan dengan Linear Search, sedangkan Binary Search hanya sekitar 17.

**Keputusan:**
- Pakai **Linear Search** jika data kecil, tidak terurut, dan hanya dicari satu atau beberapa kali.
- Pakai **Binary Search** jika pencarian dilakukan berulang (pelayanan komplain setiap hari) atau data sudah terurut.
- Untuk aplikasi POS kedai kopi ini, rekomendasi: **Binary Search**.

**Konsekuensi:**
- Data baru yang masuk harus dijaga tetap terurut (misalnya id selalu bertambah), jika tidak Binary Search memberi hasil salah.
- Aplikasi tetap mengurutkan dengan merge sort buatan sendiri saat data dimuat sebagai pengaman jika data masukan tidak terurut.
- Kode rekursif sedikit lebih rumit dibanding perulangan, tetapi kedalamannya hanya sekitar log n, sehingga aman dari stack overflow.

## 10. Referensi
1. Levitin, A. *Introduction to the Design and Analysis of Algorithms*, 3rd ed.
2. Neapolitan, R. *Foundations of Algorithms*, 5th ed.
3. Dataset: Coffee Shop Sales (Maven Roasters), Kaggle: https://www.kaggle.com/datasets/agungpambudi/trends-product-coffee-shop-sales-revenue-dataset
