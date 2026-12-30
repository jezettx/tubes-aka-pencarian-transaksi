// FILE: algoritma.js · TUGAS: Linear Search (iteratif), Binary Search (rekursif), dan Strategy

// ---------- 1. LINEAR SEARCH (ITERATIF) ----------
// Mencari target secara berurutan dari indeks 0 sampai akhir array.
// Kompleksitas: Best O(1), Average O(n), Worst O(n).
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

// ---------- 2. BINARY SEARCH (REKURSIF) ----------
// Syarat: array data sudah terurut menaik.
// Membagi ruang pencarian menjadi dua menggunakan indeks tanpa menyalin array.
// Kompleksitas: Best O(1), Average O(log n), Worst O(log n).
function binarySearchRekursif(
  data,
  target,
  kiri = 0,
  kanan = data.length - 1,
  langkah = 0
) {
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

// ---------- 3. STRATEGY ----------
// Penghubung algoritma pencarian ke ui.js dan pengukuran.js.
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
