// FILE: pengukuran.js · PEMILIK: Frydan (leader)
// TUGAS: Pengukuran running time: skenario best, average, worst. Tiap algoritma diukur sendiri-sendiri.

const UKURAN_N = [100, 200, 400, 600, 800, 1000];
const TOTAL_PANGGILAN = 50000;                   // diulang banyak kali, karena 1 pencarian sangat cepat
const PUTARAN = 5;                               // jumlah putaran pengukuran, diambil yang tercepat

function ukurCari(cari, ids, targets) {
  let jumlahLangkah = 0;
  for (const t of targets) jumlahLangkah += cari(ids, t).langkah;
  const reps = Math.ceil(TOTAL_PANGGILAN / targets.length);
  const putaran = () => {
    const t0 = performance.now();                // hanya proses pencarian yang diukur
    for (let r = 0; r < reps; r++) for (let k = 0; k < targets.length; k++) cari(ids, targets[k]);
    return performance.now() - t0;
  };
  putaran();                                     // pemanasan, tidak dihitung
  let terbaik = Infinity;
  for (let i = 0; i < PUTARAN; i++) terbaik = Math.min(terbaik, putaran());
  return { langkah: jumlahLangkah / targets.length, mikro: (terbaik * 1000) / (reps * targets.length) };
}

let sudahPanas = false;
function panaskan(ids) {                         // panaskan KEDUA algoritma lewat jalur ukur yang sama, sekali saja
  if (sudahPanas) return;
  for (const k in STRATEGI) ukurCari(STRATEGI[k].cari, ids, ids.slice(0, 20));
  sudahPanas = true;
}

// Sampel disimpan per n, jadi Linear dan Binary memakai data yang sama walau diukur terpisah.
const cacheSampel = {};
function sampelUji(semua, n) {
  if (!cacheSampel[n]) {
    const ids = ambilSampel(semua, n).map(d => d.id);
    const acak = [];
    for (let i = 0; i < 100; i++) acak.push(ids[Math.floor(Math.random() * ids.length)]);
    cacheSampel[n] = { ids, acak };
  }
  return cacheSampel[n];
}
function hapusSampel() { for (const n in cacheSampel) delete cacheSampel[n]; }

// Ukur SATU algoritma (kunci "linear" atau "binary") pada tiga skenario.
// Best: Linear = data pertama, Binary = data tengah. Average: 100 id acak yang ada. Worst: id tidak ada dan lebih besar dari semua id.
function ukurAlgoritma(kunci, semua, n) {
  const { ids, acak } = sampelUji(semua, n);
  panaskan(ids);
  const target = {
    best: kunci === "linear" ? [ids[0]] : [ids[(ids.length - 1) >> 1]],
    average: acak,
    worst: [ids[ids.length - 1] + 1],
  };
  const hasil = {};
  for (const s in target) {
    const r = ukurCari(STRATEGI[kunci].cari, ids, target[s]);
    hasil[s] = { n: ids.length, langkah: r.langkah, us: r.mikro };
  }
  return hasil;
}