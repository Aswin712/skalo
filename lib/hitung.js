// Perhitungan harga di SERVER.
// Server selalu menghitung ulang total supaya harga tidak bisa dicurangi dari browser.
// Aturan lengkap ada di README.md bagian "Aturan Harga".

const { MENU } = require("../data/menu");

const PERSEN_PAJAK = 0.1; // pajak 10%
const BIAYA_LAYANAN = 2000; // biaya layanan per pesanan

const DAFTAR_DISKON = {
  HEMAT10: { tipe: "persen", nilai: 0.1, label: "Diskon 10%" },
  MAHASISWA20: { tipe: "persen", nilai: 0.2, label: "Diskon 20%" },
  POTONG5RB: { tipe: "nominal", nilai: 5000, label: "Potongan Rp5.000" },
};

function cariMenu(id) {
  return MENU.find((m) => m.id === Number(id));
}

function normalisasiKodeDiskon(kode) {
  return String(kode || "").trim().toUpperCase();
}

function cariDiskon(kode) {
  const kodeBersih = normalisasiKodeDiskon(kode);
  if (!kodeBersih) return null;
  const promo = DAFTAR_DISKON[kodeBersih];
  return promo ? { kode: kodeBersih, ...promo } : null;
}

function hitungNominalDiskon(subtotal, kode) {
  const promo = cariDiskon(kode);
  if (!promo || subtotal <= 0) return { kode: null, diskon: 0 };
  const mentah = promo.tipe === "persen" ? Math.round(subtotal * promo.nilai) : promo.nilai;
  return { kode: promo.kode, diskon: Math.min(subtotal, mentah) };
}

// items: [{ id, jumlah }], kodeDiskon: string opsional
function hitungRincian(items, kodeDiskon = "") {
  let subtotal = 0;
  for (const item of items) {
    const menu = cariMenu(item.id);
    if (!menu) throw new Error(`Menu dengan id ${item.id} tidak ditemukan`);
    subtotal += menu.harga * item.jumlah;
  }

  const kodeBersih = normalisasiKodeDiskon(kodeDiskon);
  if (kodeBersih && !cariDiskon(kodeBersih)) {
    throw new Error(`Kode diskon "${kodeBersih}" tidak valid`);
  }

  const { kode, diskon } = hitungNominalDiskon(subtotal, kodeBersih);
  const subtotalSetelahDiskon = Math.max(0, subtotal - diskon);
  const pajak = Math.round(subtotalSetelahDiskon * PERSEN_PAJAK);
  const total = subtotalSetelahDiskon + pajak + BIAYA_LAYANAN;

  return {
    subtotal,
    diskon,
    kode_diskon: kode,
    pajak,
    biaya_layanan: BIAYA_LAYANAN,
    total,
  };
}

module.exports = { hitungRincian, cariMenu, cariDiskon, DAFTAR_DISKON };
