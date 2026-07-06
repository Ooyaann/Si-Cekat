import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Card } from '../../components/common/Card';
import { useDialog } from '../../context/DialogContext';
import { formItems } from '../../data/formItems';

const PengaturanSistem = () => {
  const { resetSimulasi } = useData();
  const { showAlert, showConfirm } = useDialog();
  const [refreshing, setRefreshing] = useState(false);

  const [batasLayak, setBatasLayak] = useState(() => {
    return localStorage.getItem('sicekat_setting_batas_layak') || '90';
  });
  const [namaDinas, setNamaDinas] = useState(() => {
    return localStorage.getItem('sicekat_setting_nama_dinas') || 'DINAS PERHUBUNGAN KOTA SEMARANG';
  });
  const [notifAktif, setNotifAktif] = useState(() => {
    return localStorage.getItem('sicekat_setting_notif_aktif') !== 'false';
  });

  // Parameter Tambahan
  const [batasWaktu, setBatasWaktu] = useState(() => {
    return localStorage.getItem('sicekat_setting_batas_waktu') || '120';
  });
  const [periodeInspeksi, setPeriodeInspeksi] = useState(() => {
    return localStorage.getItem('sicekat_setting_periode_inspeksi') || '1';
  });
  const [thresholdPeringatan, setThresholdPeringatan] = useState(() => {
    return localStorage.getItem('sicekat_setting_threshold_peringatan') || '30';
  });

  // Item Kritis
  const [kritisItems, setKritisItems] = useState(() => {
    const stored = localStorage.getItem('sicekat_setting_kritis_items');
    if (stored) return JSON.parse(stored);
    
    // Default kritis: Seksi I dan Seksi II
    const defaultKritis = [
      ...formItems.seksiI.map(i => i.id),
      ...Object.values(formItems.seksiII).flatMap(sec => sec.items.map(i => i.id))
    ];
    return defaultKritis;
  });

  const handleToggleKritisItem = (id) => {
    setKritisItems(prev => {
      if (prev.includes(id)) {
        return prev.filter(item => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    localStorage.setItem('sicekat_setting_batas_layak', batasLayak);
    localStorage.setItem('sicekat_setting_nama_dinas', namaDinas);
    localStorage.setItem('sicekat_setting_notif_aktif', String(notifAktif));
    localStorage.setItem('sicekat_setting_batas_waktu', batasWaktu);
    localStorage.setItem('sicekat_setting_periode_inspeksi', periodeInspeksi);
    localStorage.setItem('sicekat_setting_threshold_peringatan', thresholdPeringatan);
    localStorage.setItem('sicekat_setting_kritis_items', JSON.stringify(kritisItems));

    showAlert({
      title: 'Pengaturan Disimpan',
      message: 'Seluruh konfigurasi parameter sistem, item kritis, dan instansi berhasil diperbarui.',
      type: 'success'
    });
  };

  const handleResetSimulasi = async () => {
    showConfirm({
      title: 'Reset Simulasi?',
      message: 'Apakah Anda yakin ingin mengatur ulang seluruh data simulasi? Tindakan ini akan menghapus semua penambahan supir, armada, perpanjangan dokumen, dan riwayat inspeksi baru yang telah Anda buat.',
      confirmText: 'Reset Sekarang',
      cancelText: 'Batal',
      onConfirm: async () => {
        setRefreshing(true);
        await resetSimulasi();
        setRefreshing(false);
        showAlert({
          title: 'Reset Berhasil',
          message: 'Simulasi berhasil diatur ulang ke kondisi data awal.',
          type: 'success',
          onClose: () => {
            window.location.reload();
          }
        });
      }
    });
  };

  // Helper to render sections for critical items checklist
  const renderItemCheckboxes = (items, sectionLabel) => {
    return (
      <div className="space-y-2 mt-3">
        <h4 className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wide border-b border-slate-200 pb-1 mb-2">{sectionLabel}</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {items.map(item => {
            const isChecked = kritisItems.includes(item.id);
            return (
              <label key={item.id} className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs font-bold select-none cursor-pointer transition-all duration-150 ${isChecked ? 'bg-primary/5 border-primary/30 text-primary shadow-sm' : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50 hover:text-slate-950'}`}>
                <input 
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => handleToggleKritisItem(item.id)}
                  className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4 mt-0.5"
                />
                <div>
                  <span className="font-mono text-[9px] text-slate-700 font-extrabold block">{item.id}</span>
                  <span className="leading-tight block mt-0.5">{item.label}</span>
                </div>
              </label>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 select-none max-w-5xl animate-fade-in pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-extrabold text-neutral-dark flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-[28px]">settings</span>
          <span>Pengaturan Sistem</span>
        </h1>
        <p className="text-slate-800 text-sm mt-1 font-semibold">Konfigurasi variabel sistem inspeksi, batas kelayakan, item kritis, dan data simulasi</p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* parameter kelayakan dan waktu */}
        <Card className="p-5 bg-white/70 backdrop-blur-md border border-slate-200 hover:border-slate-300 transition-all duration-300">
          <h3 className="font-display text-sm font-bold text-neutral-dark mb-4 pb-2 border-b border-slate-200 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">tune</span>
            <span>Parameter Sistem & Batas Kelaikan</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-[10px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5">
                Minimal Skor Kelayakan Jalan (%)
              </label>
              <div className="flex items-center gap-3">
                <input 
                  type="number" 
                  min="50" 
                  max="100"
                  value={batasLayak}
                  onChange={(e) => setBatasLayak(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm font-bold text-neutral-dark outline-none transition-shadow"
                  required
                />
                <span className="text-sm font-extrabold text-slate-800">%</span>
              </div>
              <p className="text-[10px] font-bold text-slate-700 mt-1.5 leading-relaxed">
                Menentukan batas persentase minimal item penunjang/teknis yang harus bernilai OK agar bus mendapatkan status akhir &quot;Layak Jalan&quot;.
              </p>
            </div>

            <div>
              <label className="block text-[10px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5">
                Batas Waktu Minimal Pengisian (Detik)
              </label>
              <div className="flex items-center gap-3">
                <input 
                  type="number" 
                  min="30" 
                  max="600"
                  value={batasWaktu}
                  onChange={(e) => setBatasWaktu(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm font-bold text-neutral-dark outline-none transition-shadow"
                  required
                />
                <span className="text-sm font-extrabold text-slate-800">Detik</span>
              </div>
              <p className="text-[10px] font-bold text-slate-700 mt-1.5 leading-relaxed">
                Batas waktu pengerjaan ramp check tercepat. Jika supir menyubmit di bawah waktu ini, sistem memicu notifikasi peringatan anti-fraud.
              </p>
            </div>

            <div>
              <label className="block text-[10px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5">
                Periode Wajib Inspeksi (Hari)
              </label>
              <div className="flex items-center gap-3">
                <input 
                  type="number" 
                  min="1" 
                  max="30"
                  value={periodeInspeksi}
                  onChange={(e) => setPeriodeInspeksi(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm font-bold text-neutral-dark outline-none transition-shadow"
                  required
                />
                <span className="text-sm font-extrabold text-slate-800">Hari sekali</span>
              </div>
              <p className="text-[10px] font-bold text-slate-700 mt-1.5 leading-relaxed">
                Jarak interval wajib bagi setiap supir untuk melakukan pemeriksaan kelayakan kendaraan yang mereka kendarai.
              </p>
            </div>

            <div>
              <label className="block text-[10px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5">
                Peringatan Dokumen SIM/KIR (Hari)
              </label>
              <div className="flex items-center gap-3">
                <input 
                  type="number" 
                  min="7" 
                  max="90"
                  value={thresholdPeringatan}
                  onChange={(e) => setThresholdPeringatan(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm font-bold text-neutral-dark outline-none transition-shadow"
                  required
                />
                <span className="text-sm font-extrabold text-slate-800">Hari</span>
              </div>
              <p className="text-[10px] font-bold text-slate-700 mt-1.5 leading-relaxed">
                Periode hari sebelum dokumen SIM supir atau KIR armada kedaluwarsa untuk memicu tanda warning oranye pada dashboard dan notifikasi.
              </p>
            </div>
          </div>
        </Card>

        {/* Daftar item kritis */}
        <Card className="p-5 bg-white/70 backdrop-blur-md border border-slate-200 hover:border-slate-300 transition-all duration-300">
          <h3 className="font-display text-sm font-bold text-neutral-dark mb-2 pb-2 border-b border-slate-200 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">gavel</span>
            <span>Konfigurasi Daftar Item Kritis (Wajib Layak)</span>
          </h3>
          <p className="text-[11px] font-bold text-slate-700 leading-relaxed mb-4">
            Centang item-item di bawah ini agar dideklarasikan sebagai **Item Kritis**. Jika item kritis bernilai rusak/tidak layak, maka status akhir kendaraan otomatis dinyatakan **TIDAK LAYAK JALAN** tanpa melihat persentase skor kelayakan.
          </p>

          <div className="space-y-6">
            {renderItemCheckboxes(formItems.seksiI, 'Seksi I - Unsur Administrasi')}
            
            {Object.entries(formItems.seksiII).map(([key, value]) => 
              renderItemCheckboxes(value.items, `Seksi II - ${value.title}`)
            )}
            
            {Object.entries(formItems.seksiIII).map(([key, value]) => 
              renderItemCheckboxes(value.items, `Seksi III - ${value.title}`)
            )}
          </div>
        </Card>

        {/* Info Dinas */}
        <Card className="p-5 bg-white/70 backdrop-blur-md border border-slate-200 hover:border-slate-300 transition-all duration-300">
          <h3 className="font-display text-sm font-bold text-neutral-dark mb-4 pb-2 border-b border-slate-200 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">domain</span>
            <span>Informasi Instansi & Header</span>
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5">
                Nama Dinas Perhubungan / Instansi
              </label>
              <input 
                type="text" 
                value={namaDinas}
                onChange={(e) => setNamaDinas(e.target.value)}
                className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm font-bold text-neutral-dark outline-none transition-shadow"
                required
              />
              <p className="text-[11px] font-bold text-slate-700 mt-2">
                Nama instansi ini akan dicantumkan di bagian kop surat / judul header pada hasil ekspor formulir keselamatan PDF.
              </p>
            </div>

            <div className="flex items-center justify-between py-2 border-t border-slate-200 mt-4">
              <div>
                <span className="text-xs font-bold text-neutral-dark block">Kirim Notifikasi Alert</span>
                <span className="text-[11px] font-bold text-slate-700">Aktifkan in-app banner alert ketika ada temuan armada kritis.</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={notifAktif} 
                  onChange={(e) => setNotifAktif(e.target.checked)} 
                  className="sr-only peer" 
                />
                <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 border-b border-slate-200 pb-6">
          <button 
            type="submit"
            className="h-10 px-5 bg-primary text-white font-bold text-xs uppercase tracking-wider rounded-lg hover:bg-opacity-95 active:scale-95 transition-all flex items-center gap-1.5 shadow-sm btn-press"
          >
            <span className="material-symbols-outlined text-[18px]">save</span>
            <span>Simpan Pengaturan</span>
          </button>
        </div>
      </form>

      {/* Zona Bahaya / Reset Simulasi */}
      <Card className="p-5 border-status-danger/35 bg-white/70 backdrop-blur-md relative overflow-hidden">
        <h3 className="font-display text-sm font-bold text-status-danger mb-4 pb-2 border-b border-status-danger/20 flex items-center gap-2">
          <span className="material-symbols-outlined text-status-danger text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>gpp_bad</span>
          <span>Zona Bahaya (Data Simulasi)</span>
        </h3>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-xs font-bold text-neutral-dark block">Atur Ulang Data Simulasi</span>
            <span className="text-[11px] font-bold text-slate-700 leading-relaxed block mt-1 max-w-lg">
              Tindakan ini akan mengosongkan seluruh data yang tersimpan di localStorage (termasuk riwayat inspeksi, supir baru, armada baru) dan mengembalikan data bawaan (seed data).
            </span>
          </div>

          <button 
            type="button"
            onClick={handleResetSimulasi}
            disabled={refreshing}
            className="h-10 px-4 bg-status-danger text-white font-bold text-xs uppercase tracking-wider rounded-lg hover:bg-opacity-90 active:scale-95 transition-all flex items-center gap-1.5 shrink-0 shadow-sm btn-press"
          >
            <span className={`material-symbols-outlined text-[16px] ${refreshing ? 'animate-spin' : ''}`}>sync</span>
            <span>Reset Simulasi</span>
          </button>
        </div>
      </Card>
    </div>
  );
};

export default PengaturanSistem;
