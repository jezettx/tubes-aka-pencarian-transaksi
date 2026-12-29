// FILE: ui.js · PEMILIK: Haikal (frontend)
// TUGAS: Logika halaman: muat CSV, tombol cari, tabel, dan grafik

(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const NAMA = { best: "Best", average: "Average", worst: "Worst" };
  let semua = [], dataUrut = [], ids = [], hasil = null;

  for (const k in STRATEGI) {
    const o = document.createElement("option"); o.value = k; o.textContent = STRATEGI[k].nama; $("algo").appendChild(o);
  }

  $("berkas").onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      semua = parseCSV(await f.text());
      dataUrut = urutkanById(semua);
      ids = dataUrut.map(d => d.id);
      $("stDataset").textContent = `Dataset dimuat: ${semua.length.toLocaleString("id-ID")} transaksi.`;
      $("cari").disabled = $("run").disabled = false;
    } catch (err) { $("stDataset").textContent = "Gagal memuat dataset: " + err.message + "."; }
  };

  $("cari").onclick = () => {
    const target = Number($("idCari").value), s = STRATEGI[$("algo").value];
    const t0 = performance.now(), r = s.cari(ids, target), ms = performance.now() - t0;
    $("hasilCari").textContent = r.indeks < 0
      ? `ID ${target} tidak ditemukan. ${r.langkah} perbandingan dengan ${s.nama}.`
      : `Ditemukan: ID ${target}, tanggal ${dataUrut[r.indeks].tanggal}, lokasi ${dataUrut[r.indeks].lokasi}. ${r.langkah} perbandingan dengan ${s.nama}, ${ms.toFixed(4)} ms.`;
  };

  function baris() {
    const b = [];
    for (const s of ["best", "average", "worst"]) for (const h of hasil[s])
      b.push([NAMA[s], h.n, h.lLangkah.toFixed(1), h.lUs.toFixed(4), h.bLangkah.toFixed(1), h.bUs.toFixed(4)]);
    return b;
  }

  function gambar() {
    const cv = $("cv"), dpr = window.devicePixelRatio || 1;
    cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr;
    const c = cv.getContext("2d"); c.scale(dpr, dpr);
    const W = cv.clientWidth, H = cv.clientHeight, L = 64, R = 16, Tp = 16, B = 44;
    c.clearRect(0, 0, W, H);
    if (!hasil) return;
    const seri = hasil[$("skn").value].map(h => ({ n: h.n, it: h.lUs, rek: h.bUs }));
    if (!seri.length) return;
    const maxN = Math.max(...seri.map(h => h.n)), maxT = Math.max(...seri.flatMap(h => [h.it, h.rek])) * 1.1 || 1;
    const X = n => L + (n / maxN) * (W - L - R), Y = t => H - B - (t / maxT) * (H - B - Tp);
    c.strokeStyle = "#e2e2ee"; c.fillStyle = "#5b5b75"; c.font = "12px system-ui"; c.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const t = maxT * i / 4, y = Y(t);
      c.beginPath(); c.moveTo(L, y); c.lineTo(W - R, y); c.stroke();
      c.textAlign = "right"; c.fillText(t.toFixed(t < 1 ? 3 : 1) + " µs", L - 6, y + 4);
    }
    c.textAlign = "center";
    seri.forEach(h => c.fillText(h.n, X(h.n), H - B + 18));
    c.fillText("n (ukuran data)", L + (W - L - R) / 2, H - 6);
    [["it", "#2b2a8f"], ["rek", "#c00000"]].forEach(([k, col]) => {
      c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2.5; c.beginPath();
      seri.forEach((h, i) => (i ? c.lineTo : c.moveTo).call(c, X(h.n), Y(h[k])));
      c.stroke();
      seri.forEach(h => { c.beginPath(); c.arc(X(h.n), Y(h[k]), 3.5, 0, 7); c.fill(); });
    });
  }

  function tampil() {
    const tb = $("tbl").querySelector("tbody"); tb.textContent = "";
    const rows = baris();
    rows.forEach(r => {
      const tr = document.createElement("tr");
      r.forEach(v => { const td = document.createElement("td"); td.textContent = v; tr.appendChild(td); });
      tb.appendChild(tr);
    });
    $("md").textContent = "| Skenario | n | Linear (langkah) | Linear (µs) | Binary (langkah) | Binary (µs) |\n|---|---|---|---|---|---|\n"
      + rows.map(r => "| " + r.join(" | ") + " |").join("\n");
    gambar();
  }

  $("run").onclick = async () => {
    $("run").disabled = $("copy").disabled = true;
    hasil = { best: [], average: [], worst: [] };
    for (const n of UKURAN_N) {
      $("status").textContent = `Mengukur n = ${n}…`;
      await new Promise(r => setTimeout(r, 30));
      const h = ukurUkuran(semua, n);
      for (const s in h) hasil[s].push(h[s]);
      tampil();
    }
    $("status").textContent = "Selesai. Semua skenario dan ukuran n sudah diukur.";
    $("run").disabled = false; $("copy").disabled = false;
  };
  $("copy").onclick = () => navigator.clipboard.writeText($("md").textContent).then(
    () => $("status").textContent = "Tabel tersalin. Tempel di README.",
    () => $("status").textContent = "Tidak bisa menyalin otomatis. Blok teks di kotak bawah lalu salin manual.");
  $("skn").onchange = gambar;
  window.addEventListener("resize", gambar);
})();
