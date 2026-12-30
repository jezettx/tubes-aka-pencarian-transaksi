// FILE: data.js · PEMILIK: Farras
// TUGAS: Baca CSV dataset, sampling, dan merge sort buatan sendiri

// ---------- Pengurutan buatan sendiri (merge sort bottom-up), bukan Array.sort ----------
function urutkanById(data) {
  let src = data.slice(), dst = new Array(src.length);
  for (let lebar = 1; lebar < src.length; lebar *= 2) {
    for (let awal = 0; awal < src.length; awal += 2 * lebar) {
      const tengah = Math.min(awal + lebar, src.length), akhir = Math.min(awal + 2 * lebar, src.length);
      let i = awal, j = tengah, k = awal;
      while (i < tengah && j < akhir) dst[k++] = src[i].id <= src[j].id ? src[i++] : src[j++];
      while (i < tengah) dst[k++] = src[i++];
      while (j < akhir) dst[k++] = src[j++];
    }
    [src, dst] = [dst, src];
  }
  return src;
}

// ---------- Dataset asli: baca CSV ----------
function bagi(baris) {                           // pisah kolom, aman untuk teks dalam tanda kutip
  const hasil = []; let sel = "", kutip = false;
  for (const c of baris) {
    if (c === '"') kutip = !kutip;
    else if (c === "," && !kutip) { hasil.push(sel); sel = ""; }
    else sel += c;
  }
  hasil.push(sel);
  return hasil;
}
function parseCSV(teks) {
  const baris = teks.split(/\r?\n/);
  const kolom = bagi(baris[0]).map(k => k.trim().toLowerCase());
  const posisi = nama => { for (let i = 0; i < kolom.length; i++) if (kolom[i] === nama) return i; return -1; };
  const iId = posisi("transaction_id"), iTgl = posisi("transaction_date"), iLok = posisi("store_location");
  if (iId < 0) throw new Error("kolom transaction_id tidak ada di file ini");
  const data = [];
  for (let r = 1; r < baris.length; r++) {
    if (!baris[r].trim()) continue;
    const s = bagi(baris[r]), id = Number(s[iId]);
    if (Number.isNaN(id)) continue;
    data.push({ id, tanggal: iTgl >= 0 ? s[iTgl] : "-", lokasi: iLok >= 0 ? s[iLok] : "-" });
  }
  return data;
}

// ---------- Sampling n data dari dataset asli, lalu diurutkan ----------
function ambilSampel(semua, n) {
  const salinan = semua.slice(), m = Math.min(n, salinan.length);
  for (let i = 0; i < m; i++) {                  // acak sebagian (Fisher-Yates)
    const j = i + Math.floor(Math.random() * (salinan.length - i));
    [salinan[i], salinan[j]] = [salinan[j], salinan[i]];
  }
  return urutkanById(salinan.slice(0, m));
}
