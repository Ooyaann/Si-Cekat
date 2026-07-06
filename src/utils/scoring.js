import { formItems } from '../data/formItems';

export const calculateScore = (formData) => {
  let isSeksiIFail = false;
  let isSeksiIIFail = false;
  let isSeksiIIIFail = false;
  
  const itemBermasalah = [];
  let totalItems = 0;
  let okItems = 0;

  const isOkState = (kondisi) => {
    return ['ada_berlaku', 'ok', 'ada', 'baik', 'berfungsi'].includes(kondisi);
  };

  // Ambil item kritis dari settings
  let kritisItems = null;
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const stored = window.localStorage.getItem('sicekat_setting_kritis_items');
      if (stored) {
        kritisItems = JSON.parse(stored);
      }
    } catch (e) {
      console.error(e);
    }
  }

  if (!kritisItems) {
    kritisItems = [
      ...formItems.seksiI.map(i => i.id),
      ...Object.values(formItems.seksiII).flatMap(sec => sec.items.map(i => i.id))
    ];
  }

  // Helper to process an item
  const processItem = (item, value, seksiName) => {
    totalItems++;
    if (!value || value.kondisi === undefined) {
      // Belum diisi, tidak dihitung OK
      return;
    }

    if (isOkState(value.kondisi)) {
      okItems++;
    } else {
      // Gagal
      const isKritis = kritisItems.includes(item.id);
      if (isKritis) {
        if (item.id.startsWith('ADM-')) {
          isSeksiIFail = true;
        } else {
          isSeksiIIFail = true;
        }
      } else {
        isSeksiIIIFail = true;
      }

      // Cek detil Kanan/Kiri jika ada
      if (value.detail) {
        if (!value.detail.kanan) itemBermasalah.push({ kode: item.id, label: `${item.label} (Kanan)`, seksi: seksiName });
        if (!value.detail.kiri) itemBermasalah.push({ kode: item.id, label: `${item.label} (Kiri)`, seksi: seksiName });
      } else {
        itemBermasalah.push({ kode: item.id, label: item.label, seksi: seksiName });
      }
    }
  };

  // Cek Seksi I (Administrasi)
  formItems.seksiI.forEach(item => {
    const value = formData.seksiI?.[item.id];
    processItem(item, value, 'I');
  });

  // Cek Seksi II (Teknis Utama)
  Object.values(formItems.seksiII).forEach(section => {
    section.items.forEach(item => {
      const value = formData.seksiII?.[item.id];
      processItem(item, value, 'II');
    });
  });

  // Cek Seksi III (Teknis Penunjang)
  Object.values(formItems.seksiIII).forEach(section => {
    section.items.forEach(item => {
      const value = formData.seksiIII?.[item.id];
      processItem(item, value, 'III');
    });
  });

  // Tentukan Status Final dan Sanksi berdasarkan prioritas
  let statusFinal = 'LAYAK';
  let sanksi = 'DIIJINKAN_OPERASIONAL';

  // Batas layak custom dari settings
  let batasLayak = 90;
  if (typeof window !== 'undefined' && window.localStorage) {
    const storedBatas = window.localStorage.getItem('sicekat_setting_batas_layak');
    if (storedBatas) {
      batasLayak = Number(storedBatas);
    }
  }

  const skorPersen = totalItems > 0 ? Math.round((okItems / totalItems) * 100) : 0;

  if (isSeksiIFail) {
    statusFinal = 'TIDAK_LAYAK';
    sanksi = 'TILANG_DILARANG_OPERASIONAL';
  } else if (isSeksiIIFail) {
    statusFinal = 'TIDAK_LAYAK';
    sanksi = 'DILARANG_OPERASIONAL';
  } else if (skorPersen < batasLayak || isSeksiIIIFail) {
    statusFinal = 'PERINGATAN';
    sanksi = 'PERINGATAN_PERBAIKI';
  }

  return {
    statusFinal,
    sanksi,
    skorPersen,
    itemBermasalah
  };
};
