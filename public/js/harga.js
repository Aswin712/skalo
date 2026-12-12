// Perhitungan harga di BROWSER, untuk ditampilkan ke pembeli sebelum memesan.
// Aturan lengkap ada di README.md bagian "Aturan Harga".

const PAJAK_PERSEN = 0.1; // pajak 10%
const BIAYA_LAYANAN = 2000; // biaya layanan per pesanan

const DAFTAR_DISKON = {
  HEMAT10: { tipe: "persen", nilai: 0.1, label: "Diskon 10%" },
  MAHASISWA20: { tipe: "persen", nilai: 0.2, label: "Diskon 20%" },
  POTONG5RB: { tipe: "nominal", nilai: 5000, label: "Potongan Rp5.000" },
};

function normalisasiKodeDiskon(kode) {
  return String(kode || "").trim().toUpperCase();
}

function cariDiskonBrowser(kode) {
  const kodeBersih = normalisasiKodeDiskon(kode);
  if (!kodeBersih) return null;
  const promo = DAFTAR_DISKON[kodeBersih];
  return promo ? { kode: kodeBersih, ...promo } : null;
}

// keranjang: [{ id, nama, harga, jumlah }], kodeDiskon: string opsional
function hitungRincianBrowser(keranjang, kodeDiskon = "") {
  if (keranjang.length === 0) {
    return { subtotal: 0, diskon: 0, kode_diskon: null, pajak: 0, biaya_layanan: 0, total: 0 };
  }

  const subtotal = keranjang.reduce((jml, item) => jml + item.harga * item.jumlah, 0);
  const promo = cariDiskonBrowser(kodeDiskon);
  let diskon = 0;
  if (promo) {
    const mentah = promo.tipe === "persen" ? Math.round(subtotal * promo.nilai) : promo.nilai;
    diskon = Math.min(subtotal, mentah);
  }
  const subtotalSetelahDiskon = Math.max(0, subtotal - diskon);
  const pajak = Math.round(subtotalSetelahDiskon * PAJAK_PERSEN);
  const total = subtotalSetelahDiskon + pajak + BIAYA_LAYANAN;

  return {
    subtotal,
    diskon,
    kode_diskon: promo ? promo.kode : null,
    pajak,
    biaya_layanan: BIAYA_LAYANAN,
    total,
  };
}

function formatRupiah(angka) {
  return "Rp" + Number(angka).toLocaleString("id-ID");
}
