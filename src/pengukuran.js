// FILE: pengukuran.js · PEMILIK: Frydan (leader)
// TUGAS: Pengukuran running time: skenario best, average, worst

// ---------- Pengukuran ----------
const UKURAN_N = [100, 200, 400, 600, 800, 1000];
const TOTAL_PANGGILAN = 50000;                   // diulang banyak kali, karena 1 pencarian sangat cepat

function ukurCari(cari, ids, targets) {
  let jumlahLangkah = 0;
  for (const t of targets) jumlahLangkah += cari(ids, t).langkah;
  const reps = Math.ceil(TOTAL_PANGGILAN / targets.length);
  const t0 = performance.now();                  // hanya proses pencarian yang diukur
  for (let r = 0; r < reps; r++) for (let k = 0; k < targets.length; k++) cari(ids, targets[k]);
  const ms = performance.now() - t0;
  return { langkah: jumlahLangkah / targets.length, mikro: (ms * 1000) / (reps * targets.length) };
}

// Best: Linear = data pertama, Binary = data tengah. Average: 100 id acak yang ada. Worst: id tidak ada.
function ukurUkuran(semua, n) {
  const ids = ambilSampel(semua, n).map(d => d.id);
  const acak = [];
  for (let i = 0; i < 100; i++) acak.push(ids[Math.floor(Math.random() * ids.length)]);
  const skenario = {
    best:    { linear: [ids[0]], binary: [ids[(ids.length - 1) >> 1]] },
    average: { linear: acak, binary: acak },
    worst:   { linear: [-1], binary: [-1] },
  };
  const hasil = {};
  for (const s in skenario) {
    const l = ukurCari(STRATEGI.linear.cari, ids, skenario[s].linear);
    const b = ukurCari(STRATEGI.binary.cari, ids, skenario[s].binary);
    hasil[s] = { n: ids.length, lLangkah: l.langkah, lUs: l.mikro, bLangkah: b.langkah, bUs: b.mikro };
  }
  return hasil;
}