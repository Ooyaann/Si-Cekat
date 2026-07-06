import { PDFDocument, rgb } from 'pdf-lib';
import { PDF_FIELDS } from './pdfFieldConfig';

const drawCheck = (page, x, y, size = 8.5) => {
  // Apply visual offset to center it perfectly in the physical template's checkbox
  // A standard checkbox is about 9x9 points.
  // Drawing at x, y directly puts the checkmark too far left and down.
  // We add 1.5 to x and 1.0 to y.
  const offsetX = x + 1.5;
  const offsetY = y + 1.0;

  try {
    // Draw a geometrically perfect checkmark using lines
    // Line 1 (short leg): from (x + 10% size, y + 35% size) to (x + 35% size, y + 10% size)
    page.drawLine({
      start: { x: offsetX + size * 0.1, y: offsetY + size * 0.35 },
      end: { x: offsetX + size * 0.35, y: offsetY + size * 0.1 },
      thickness: 1.5,
      color: rgb(0, 0, 0),
    });
    // Line 2 (long leg): from (x + 35% size, y + 10% size) to (x + 85% size, y + 85% size)
    page.drawLine({
      start: { x: offsetX + size * 0.35, y: offsetY + size * 0.1 },
      end: { x: offsetX + size * 0.85, y: offsetY + size * 0.85 },
      thickness: 1.5,
      color: rgb(0, 0, 0),
    });
  } catch (err) {
    console.error("Gagal menggambar checkmark:", err);
    // Fallback to safe character 'V' if geometry drawing fails
    try {
      page.drawText('V', { x, y, size, color: rgb(0, 0, 0) });
    } catch {}
  }
};

// Helper to handle drawing text with fallback
const safeDrawText = (page, text, x, y, size = 10) => {
  if (text !== null && text !== undefined && String(text).trim() !== '') {
    try {
      page.drawText(String(text), { x, y, size, color: rgb(0, 0, 0) });
    } catch (err) {
      console.warn(`Gagal menulis teks "${text}" di (${x}, ${y}):`, err);
    }
  }
};

// Helper to draw wrapped text for multiline values (like Catatan)
const drawWrappedText = (page, text, x, y, size, maxWidth, lineSpacing = 10) => {
  if (text !== null && text !== undefined && String(text).trim() !== '') {
    try {
      const words = String(text).split(' ');
      let lines = [];
      let currentLine = '';

      words.forEach(word => {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        const testWidth = testLine.length * (size * 0.55); // rough character width approximation
        if (testWidth > maxWidth && currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = testLine;
        }
      });
      if (currentLine) {
        lines.push(currentLine);
      }

      lines.forEach((line, index) => {
        page.drawText(line, {
          x,
          y: y - index * lineSpacing,
          size,
          color: rgb(0, 0, 0)
        });
      });
    } catch (err) {
      console.warn(`Gagal menulis wrapped text "${text}" di (${x}, ${y}):`, err);
    }
  }
};

// Cek apakah kondisi termasuk "OK" (baik/berfungsi/ada)
const isOkKondisi = (kondisi) => {
  return ['ada_berlaku', 'ok', 'ada', 'baik', 'berfungsi'].includes(kondisi);
};

// Cek apakah kondisi termasuk "GAGAL" (rusak/tidak ada/tidak berfungsi)
const isFailKondisi = (kondisi) => {
  return ['gagal', 'tidak_berlaku', 'tidak_ada', 'buruk', 'kurang_baik', 'tidak_berfungsi'].includes(kondisi);
};

// Normalize inspeksi data to handle different data formats
const normalizeInspeksiData = (data) => {
  // Handle lokasi: could be { tipe, nama } object or flat fields
  let lokasi = data.lokasi;
  if (!lokasi || typeof lokasi !== 'object') {
    lokasi = {
      tipe: data.lokasiTipe || 'Lainnya',
      nama: data.lokasiNama || ''
    };
  }

  return {
    ...data,
    lokasi,
    tanggal: data.tanggal || new Date().toISOString().split('T')[0],
    catatan: data.catatan || '',
    hasil: data.hasil || { statusFinal: 'LAYAK', sanksi: 'DIIJINKAN_OPERASIONAL', skorPersen: 0, itemBermasalah: [] },
    seksiI: data.seksiI || {},
    seksiII: data.seksiII || {},
    seksiIII: data.seksiIII || {},
  };
};

export const generatePDF = async (inspeksiData, supirData, kendaraanData, onProgress, shouldDownload = true) => {
  try {
    if (onProgress) onProgress('Menghubungkan ke server...');

    // Normalize data
    const data = normalizeInspeksiData(inspeksiData);

    // 1. Fetch template PDF
    const baseUrl = import.meta.env.BASE_URL || '/';
    const pdfUrl = `${baseUrl.endsWith('/') ? baseUrl : baseUrl + '/'}templates/formulir_inspeksi_keselamatan.pdf`;
    
    if (onProgress) onProgress('Mengunduh template formulir...');
    
    let response;
    try {
      response = await fetch(pdfUrl);
    } catch (fetchError) {
      throw new Error(`Tidak dapat mengakses template PDF. Pastikan file tersedia di server. (${fetchError.message})`, { cause: fetchError });
    }
    
    if (!response.ok) {
      throw new Error(`Template PDF tidak ditemukan (status ${response.status}). Pastikan file "formulir_inspeksi_keselamatan.pdf" ada di folder public/templates/.`);
    }
    
    const templateBytes = await response.arrayBuffer();
    
    if (!templateBytes || templateBytes.byteLength === 0) {
      throw new Error('Template PDF kosong atau rusak.');
    }
    
    if (onProgress) onProgress('Membaca template PDF...');
    
    // 2. Load PDF
    const pdfDoc = await PDFDocument.load(templateBytes);
    const pages = pdfDoc.getPages();
    
    if (pages.length === 0) {
      throw new Error('Template PDF tidak memiliki halaman.');
    }
    
    const page = pages[0];
    
    if (onProgress) onProgress('Mengisi data formulir...');
    
    // 3. Header mapping - DATA PEMERIKSAAN
    const h = PDF_FIELDS.header;
    safeDrawText(page, data.tanggal, h.hariTanggal.x, h.hariTanggal.y, h.hariTanggal.size);
    safeDrawText(page, data.lokasi?.nama, h.namaLokasi.x, h.namaLokasi.y, h.namaLokasi.size);
    safeDrawText(page, supirData?.nama, h.namaPengemudi.x, h.namaPengemudi.y, h.namaPengemudi.size);
    safeDrawText(page, supirData?.umur, h.umur.x, h.umur.y, h.umur.size);
    
    safeDrawText(page, kendaraanData?.namaPO, h.namaPO.x, h.namaPO.y, h.namaPO.size);
    safeDrawText(page, kendaraanData?.nomorPolisi, h.nomorKendaraan.x, h.nomorKendaraan.y, h.nomorKendaraan.size);
    
    // Draw Sifat Kendaraan (Reguler / Cadangan)
    const isReguler = !!kendaraanData?.dokumen?.kpReguler;
    const isCadangan = !!kendaraanData?.dokumen?.kpCadangan;
    if (isReguler && h.sifat?.reguler) {
      drawCheck(page, h.sifat.reguler.x, h.sifat.reguler.y, 10);
    } else if (isCadangan && h.sifat?.cadangan) {
      drawCheck(page, h.sifat.cadangan.x, h.sifat.cadangan.y, 10);
    }

    safeDrawText(page, kendaraanData?.dokumen?.stuk?.nomor || kendaraanData?.nomorSTUK, h.nomorSTUK.x, h.nomorSTUK.y, h.nomorSTUK.size);
    safeDrawText(page, kendaraanData?.trayek, h.trayek.x, h.trayek.y, h.trayek.size);
    
    // Lokasi checkbox (case-insensitive)
    const lokasiTipe = (data.lokasi?.tipe || '').toLowerCase();
    if (lokasiTipe.includes('terminal')) drawCheck(page, h.lokasi.terminal.x, h.lokasi.terminal.y, h.lokasi.terminal.size);
    else if (lokasiTipe.includes('pool')) drawCheck(page, h.lokasi.pool.x, h.lokasi.pool.y, h.lokasi.pool.size);
    else if (lokasiTipe) drawCheck(page, h.lokasi.lainnya.x, h.lokasi.lainnya.y, h.lokasi.lainnya.size);

    // Jenis Trayek checkbox (case-insensitive)
    const jenisTrayek = (kendaraanData?.jenisAngkutan || '').toLowerCase();
    let jenisMatched = false;
    if (jenisTrayek.includes('akap')) {
      drawCheck(page, h.jenisTrayek.akap.x, h.jenisTrayek.akap.y, h.jenisTrayek.akap.size);
      jenisMatched = true;
    } else if (jenisTrayek.includes('akdp')) {
      drawCheck(page, h.jenisTrayek.akdp.x, h.jenisTrayek.akdp.y, h.jenisTrayek.akdp.size);
      jenisMatched = true;
    } else if (jenisTrayek.includes('pariwisa')) {
      drawCheck(page, h.jenisTrayek.pariwisa.x, h.jenisTrayek.pariwisa.y, h.jenisTrayek.pariwisa.size);
      jenisMatched = true;
    } else if (jenisTrayek.includes('mpu')) {
      drawCheck(page, h.jenisTrayek.mpu.x, h.jenisTrayek.mpu.y, h.jenisTrayek.mpu.size);
      jenisMatched = true;
    }
    if (!jenisMatched && kendaraanData?.jenisAngkutan) {
      safeDrawText(page, kendaraanData.jenisAngkutan, h.jenisTrayek.x, h.jenisTrayek.y, h.jenisTrayek.size);
    }

    // 4. Fill Seksi I - UNSUR ADMINISTRASI
    if (onProgress) onProgress('Mengisi data pemeriksaan...');
    
    const fillSeksiI = (seksiData, seksiConfig) => {
      if (!seksiData || !seksiConfig) return;
      Object.keys(seksiConfig).forEach(kode => {
        const item = seksiData[kode];
        const coords = seksiConfig[kode];
        if (item && coords) {
          if (isOkKondisi(item.kondisi)) {
            // Checkbox "Ada, berlaku" / "A Umum, B1 Umum, B2 Umum"
            drawCheck(page, coords.x_ok, coords.y, coords.size || 8.5);
          } else if (isFailKondisi(item.kondisi)) {
            // Seksi I punya sub-kolom gagal: Tdk berlaku | Tdk ada | Tdk Sesuai Fisik
            if (coords.x_gagal) {
              drawCheck(page, coords.x_gagal, coords.y, coords.size || 8.5);
            }
          }
        }
      });
    };

    // 5. Fill Seksi II & III - Checkbox dengan pola OK/GAGAL + detail Kanan/Kiri
    const fillCheckboxes = (seksiData, seksiConfig) => {
      if (!seksiData || !seksiConfig) return;
      Object.keys(seksiConfig).forEach(kode => {
        const item = seksiData[kode];
        const coords = seksiConfig[kode];
        if (item && coords) {
          if (isOkKondisi(item.kondisi)) {
            drawCheck(page, coords.x_ok, coords.y, coords.size || 8.5);
          } else if (isFailKondisi(item.kondisi)) {
            drawCheck(page, coords.x_gagal, coords.y, coords.size || 8.5);
            // Untuk item kanan/kiri (lampu, ban): tandai sisi yang gagal
            if (coords.x_gagal_kanan && coords.x_gagal_kiri && item.detail) {
              // Cek per sisi: jika sisi tidak OK (false), beri check
              if (!item.detail.kanan) drawCheck(page, coords.x_gagal_kanan, coords.y, coords.size || 8.5);
              if (!item.detail.kiri) drawCheck(page, coords.x_gagal_kiri, coords.y, coords.size || 8.5);
            }
          }
        }
      });
    };

    fillSeksiI(data.seksiI, PDF_FIELDS.seksiI);
    fillCheckboxes(data.seksiII, PDF_FIELDS.seksiII);
    fillCheckboxes(data.seksiIII, PDF_FIELDS.seksiIII);

    // 6. Kesimpulan
    if (onProgress) onProgress('Menulis kesimpulan...');
    
    const res = data.hasil;
    const k = PDF_FIELDS.kesimpulan;
    
    if (res?.statusFinal === 'LAYAK' || res?.statusFinal === 'LAYAK JALAN') {
      drawCheck(page, k.layakJalan.x, k.layakJalan.y, k.layakJalan.size);
    } else if (res?.statusFinal === 'TIDAK_LAYAK' || res?.statusFinal === 'TIDAK LAYAK') {
      drawCheck(page, k.tidakLayakJalan.x, k.tidakLayakJalan.y, k.tidakLayakJalan.size);
    }
    
    // Sanksi
    if (res?.sanksi === 'DIIJINKAN_OPERASIONAL') drawCheck(page, k.diijinkanOperasi.x, k.diijinkanOperasi.y, k.diijinkanOperasi.size);
    else if (res?.sanksi === 'PERINGATAN_PERBAIKI') drawCheck(page, k.peringatanPerbaiki.x, k.peringatanPerbaiki.y, k.peringatanPerbaiki.size);
    else if (res?.sanksi === 'TILANG_DILARANG_OPERASIONAL') drawCheck(page, k.tilangDilarang.x, k.tilangDilarang.y, k.tilangDilarang.size);
    else if (res?.sanksi === 'DILARANG_OPERASIONAL') drawCheck(page, k.dilarangOperasi.x, k.dilarangOperasi.y, k.dilarangOperasi.size);

    // Catatan
    if (data.catatan) {
      drawWrappedText(page, data.catatan, k.catatan.x, k.catatan.y, k.catatan.size, k.catatan.maxWidth, k.catatan.size + 2);
    }

    // 7. Tanda Tangan Pengemudi (Embed Image)
    if (data.tandaTangan) {
      if (onProgress) onProgress('Memproses tanda tangan digital...');
      try {
        const ttdData = data.tandaTangan;
        let imgBytes;
        
        if (ttdData.startsWith('data:image/png')) {
          // ponytail: standard Uint8Array conversion. Upgrade: if browser compatibility falls below 99%
          const base64 = ttdData.split(',')[1];
          imgBytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0)).buffer;
        } else {
          imgBytes = await fetch(ttdData).then(r => r.arrayBuffer());
        }
        
        const pngImage = await pdfDoc.embedPng(imgBytes);
        const t = PDF_FIELDS.tandaTangan.pengemudi;
        page.drawImage(pngImage, {
          x: t.x,
          y: t.y,
          width: t.width,
          height: t.height,
        });
      } catch (err) {
        console.warn("Tanda tangan tidak bisa ditempel (lanjut tanpa TTD):", err.message);
      }
    }
    
    safeDrawText(page, supirData?.nama, PDF_FIELDS.tandaTangan.namaPengemudi.x, PDF_FIELDS.tandaTangan.namaPengemudi.y, PDF_FIELDS.tandaTangan.namaPengemudi.size);

    if (onProgress) onProgress('Menyusun dokumen PDF...');

    // 8. Serialize and Trigger Download/Preview
    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    
    if (shouldDownload) {
      if (onProgress) onProgress('Memulai pengunduhan...');
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `SI-CEKAT_${data.nomorRampCheck || 'inspeksi'}.pdf`;
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        if (onProgress) onProgress(null);
      }, 200);
    } else {
      if (onProgress) onProgress(null);
      return url;
    }

  } catch (error) {
    console.error("Error generating PDF:", error);
    if (onProgress) onProgress(`ERROR: ${error.message}`);
    throw error;
  }
};
