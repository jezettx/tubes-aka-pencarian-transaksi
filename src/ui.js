// FILE: ui.js · PEMILIK: Haikal (frontend)
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const NAMA = { best: "Best", average: "Average", worst: "Worst" };
  const URUTAN = ["worst", "average", "best"];
  const JUDUL = { worst: "7.1 Skenario Worst", average: "7.2 Skenario Average", best: "7.3 Skenario Best" };
  const WARNA = { linear: "#2b2a8f", binary: "#c00000" };
  const TOMBOL_UKUR = ["runLinear", "runBinary", "runSemua"];
  let semua = [], dataUrut = [], ids = [], hasil = kosong();

  function kosong() { return { linear: { best: [], average: [], worst: [] }, binary: { best: [], average: [], worst: [] } }; }
  function adaHasil() { for (const k in hasil) for (const s in hasil[k]) if (hasil[k][s].length) return true; return false; }

  for (const k in STRATEGI) {
    const o = document.createElement("option"); o.value = k; o.textContent = STRATEGI[k].nama; $("algo").appendChild(o);
  }

  $("berkas").onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      semua = parseCSV(await f.text());
      dataUrut = urutkanById(semua);
      ids = dataUrut.map(d => d.id);
      hapusSampel(); hasil = kosong(); tampil();
      $("stDataset").textContent = `Dataset dimuat: ${semua.length.toLocaleString("id-ID")} transaksi.`;
      $("cari").disabled = false; TOMBOL_UKUR.forEach(t => $(t).disabled = false);
    } catch (err) { $("stDataset").textContent = "Gagal memuat dataset: " + err.message + "."; }
  };

  $("cari").onclick = () => {
    const target = Number($("idCari").value), s = STRATEGI[$("algo").value];
    const t0 = performance.now(), r = s.cari(ids, target), ms = performance.now() - t0;
    $("hasilCari").textContent = r.indeks < 0
      ? `ID ${target} tidak ditemukan. ${r.langkah} perbandingan dengan ${s.nama}.`
      : `Ditemukan: ID ${target}, tanggal ${dataUrut[r.indeks].tanggal}, lokasi ${dataUrut[r.indeks].lokasi}. ${r.langkah} perbandingan dengan ${s.nama}, ${ms.toFixed(4)} ms.`;
  };

  // Hasil cari lama dihapus saat algoritma atau id diganti, supaya tidak tertukar dengan pilihan yang baru
  const hapusHasilCari = () => { $("hasilCari").textContent = ""; };
  $("algo").onchange = hapusHasilCari;
  $("idCari").oninput = hapusHasilCari;

  // ---------- Tabel: satu per algoritma ----------
  function isiTabel(k) {
    const tb = $(k === "linear" ? "tblLinear" : "tblBinary").querySelector("tbody"); tb.textContent = "";
    let ada = false;
    for (const s of URUTAN) for (const h of hasil[k][s]) {
      ada = true;
      const tr = document.createElement("tr");
      [NAMA[s], h.n, h.langkah.toFixed(1), h.us.toFixed(4)].forEach(v => { const td = document.createElement("td"); td.textContent = v; tr.appendChild(td); });
      tb.appendChild(tr);
    }
    if (!ada) {
      const tr = document.createElement("tr"), td = document.createElement("td");
      td.colSpan = 4; td.style.textAlign = "left"; td.style.color = "var(--muted)"; td.textContent = "Belum diukur.";
      tr.appendChild(td); tb.appendChild(tr);
    }
  }

  // ---------- Grafik: satu per skenario, garis hanya untuk algoritma yang sudah diukur ----------
  function gambarSatu(s) {
    const cv = $("cv-" + s), dpr = window.devicePixelRatio || 1;
    cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr;
    const c = cv.getContext("2d"); c.scale(dpr, dpr);
    const W = cv.clientWidth, H = cv.clientHeight, L = 64, R = 16, Tp = 16, B = 44;
    c.clearRect(0, 0, W, H);
    const seri = Object.keys(hasil).filter(k => hasil[k][s].length);
    if (!seri.length) return;
    const maxN = Math.max(...UKURAN_N), maxT = Math.max(...seri.flatMap(k => hasil[k][s].map(h => h.us))) * 1.1 || 1;
    const X = n => L + (n / maxN) * (W - L - R), Y = t => H - B - (t / maxT) * (H - B - Tp);
    c.strokeStyle = "#e2e2ee"; c.fillStyle = "#5b5b75"; c.font = "11px system-ui"; c.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const t = maxT * i / 4, y = Y(t);
      c.beginPath(); c.moveTo(L, y); c.lineTo(W - R, y); c.stroke();
      c.textAlign = "right"; c.fillText(t.toFixed(t < 1 ? 3 : 1) + " µs", L - 6, y + 4);
    }
    c.textAlign = "center";
    let terakhir = -1e9;
    UKURAN_N.forEach(n => { const x = X(n); if (x - terakhir < 22) return; terakhir = x; c.fillText(n, x, H - B + 18); });
    c.fillText("n (ukuran data)", L + (W - L - R) / 2, H - 6);
    seri.forEach(k => {
      c.strokeStyle = c.fillStyle = WARNA[k]; c.lineWidth = 2.5; c.beginPath();
      hasil[k][s].forEach((h, i) => (i ? c.lineTo : c.moveTo).call(c, X(h.n), Y(h.us)));
      c.stroke();
      hasil[k][s].forEach(h => { c.beginPath(); c.arc(X(h.n), Y(h.us), 3.5, 0, 7); c.fill(); });
    });
  }
  function gambar() { URUTAN.forEach(gambarSatu); }

  // ---------- Teks Markdown untuk README, satu blok per skenario ----------
  const KEPALA_MD = ["n", "Linear (langkah)", "Linear (µs)", "Binary (langkah)", "Binary (µs)"];

  function barisSkenario(s) {                    // satu baris per n: Linear dan Binary berdampingan, "-" jika belum diukur
    const temukan = (k, n) => { for (const h of hasil[k][s]) if (h.n === n) return h; return null; };
    const isi = (h, f) => h ? f(h) : "-";
    return UKURAN_N.map(n => {
      const l = temukan("linear", n), b = temukan("binary", n);
      return [n, isi(l, h => h.langkah.toFixed(1)), isi(l, h => h.us.toFixed(4)), isi(b, h => h.langkah.toFixed(1)), isi(b, h => h.us.toFixed(4))];
    });
  }

  function tabelMd(kepala, baris) {              // lebar kolom disesuaikan isi terpanjang, jadi rapi juga saat dibaca sebagai teks
    const lebar = kepala.map((k, i) => Math.max(k.length, ...baris.map(r => String(r[i]).length)));
    const susun = r => "| " + r.map((v, i) => String(v).padEnd(lebar[i])).join(" | ") + " |";
    return [susun(kepala), "|" + lebar.map(l => "-".repeat(l + 2)).join("|") + "|", ...baris.map(susun)].join("\n");
  }

  function teksMd(s) {
    return `### ${JUDUL[s]}\n\n![Grafik ${s} case](screenshots/grafik-${s}.png)\n\n` + tabelMd(KEPALA_MD, barisSkenario(s));
  }

  function salin(teks, pesan) {
    navigator.clipboard.writeText(teks).then(
      () => $("status").textContent = pesan,
      () => $("status").textContent = "Tidak bisa menyalin otomatis. Blok teks di kotak lalu salin manual.");
  }

  function tampilMd() {
    const wadah = $("mdWadah"); wadah.textContent = "";
    if (!adaHasil()) { wadah.textContent = "Belum ada hasil."; return; }
    URUTAN.forEach(s => {
      const kepala = document.createElement("div"); kepala.className = "row"; kepala.style.marginTop = "14px";
      const judul = document.createElement("b"); judul.textContent = "Tabel pengukuran README · Skenario " + NAMA[s];
      const tombol = document.createElement("button"); tombol.type = "button"; tombol.className = "alt"; tombol.textContent = "Salin";
      tombol.onclick = () => salin(teksMd(s), `Tabel skenario ${NAMA[s]} tersalin. Tempel di README.`);
      kepala.append(judul, tombol);

      const bungkus = document.createElement("div"); bungkus.className = "scroll"; bungkus.style.marginTop = "8px";
      const tbl = document.createElement("table"); tbl.className = "fit";
      const baris0 = tbl.createTHead().insertRow();
      KEPALA_MD.forEach(k => { const th = document.createElement("th"); th.textContent = k; baris0.appendChild(th); });
      const tbody = tbl.createTBody();
      barisSkenario(s).forEach(r => { const tr = tbody.insertRow(); r.forEach(v => { tr.insertCell().textContent = v; }); });
      bungkus.appendChild(tbl);

      const rinci = document.createElement("details");
      const ringkas = document.createElement("summary"); ringkas.textContent = "Lihat teks Markdown yang akan disalin";
      const pre = document.createElement("pre"); pre.textContent = teksMd(s);
      rinci.append(ringkas, pre);
      wadah.append(kepala, bungkus, rinci);
    });
  }

  function tampil() { isiTabel("linear"); isiTabel("binary"); tampilMd(); gambar(); $("copy").disabled = !adaHasil(); }

  // ---------- Jalankan pengukuran untuk algoritma yang dipilih ----------
  function kunci(terkunci) {
    TOMBOL_UKUR.concat(["reset"]).forEach(t => $(t).disabled = terkunci);
    $("copy").disabled = terkunci || !adaHasil();
  }

  async function jalankan(daftar) {
    kunci(true);
    for (const k of daftar) hasil[k] = { best: [], average: [], worst: [] };   // ukur ulang hanya algoritma yang dipilih
    tampil(); $("copy").disabled = true;
    for (const k of daftar) for (const n of UKURAN_N) {
      $("status").textContent = `Mengukur ${STRATEGI[k].nama}, n = ${n}…`;
      await new Promise(r => setTimeout(r, 30));
      const h = ukurAlgoritma(k, semua, n);
      for (const s in h) hasil[k][s].push(h[s]);
      tampil();
    }
    $("status").textContent = "Selesai: " + daftar.map(k => STRATEGI[k].nama).join(" dan ") + ".";
    kunci(false);
  }

  $("runLinear").onclick = () => jalankan(["linear"]);
  $("runBinary").onclick = () => jalankan(["binary"]);
  $("runSemua").onclick = () => jalankan(["linear", "binary"]);
  $("copy").onclick = () => salin(URUTAN.map(teksMd).join("\n\n"), "Semua tabel tersalin. Tempel di README bagian 7.");
  $("reset").onclick = () => { hapusSampel(); hasil = kosong(); tampil(); $("status").textContent = "Hasil dibersihkan."; };
  window.addEventListener("resize", gambar);
  tampil();
})();