import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useData } from '../../context/DataContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { CustomSelect } from '../../components/common/CustomSelect';
import { useDialog } from '../../context/DialogContext';

const ManajemenSupir = () => {
  const { supirList, addSupir, updateSupir, deleteSupir, kendaraanList } = useData();
  const { showAlert, showConfirm } = useDialog();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('Semua');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupir, setEditingSupir] = useState(null);

  // Form states
  const [nama, setNama] = useState('');
  const [nomorSIM, setNomorSIM] = useState('');
  const [tipeSIM, setTipeSIM] = useState('B1 Umum');
  const [masaBerlakuSIM, setMasaBerlakuSIM] = useState('');
  const [umur, setUmur] = useState(30);
  const [telepon, setTelepon] = useState('');
  const [status, setStatus] = useState('aktif');
  const [kendaraanAktif, setKendaraanAktif] = useState('');

  const getStatusColor = (status) => {
    switch (status) {
      case 'aktif':
        return 'success';
      case 'cuti':
        return 'warning';
      case 'nonaktif':
      default:
        return 'danger';
    }
  };

  const closeAndResetModal = () => {
    setIsModalOpen(false);
    setEditingSupir(null);
    setNama('');
    setNomorSIM('');
    setTipeSIM('B1 Umum');
    setMasaBerlakuSIM('');
    setUmur(30);
    setTelepon('');
    setStatus('aktif');
    setKendaraanAktif('');
  };

  const handleSubmitSupir = (e) => {
    e.preventDefault();
    if (editingSupir) {
      const updatedSupir = {
        ...editingSupir,
        nama,
        nomorSIM,
        tipeSIM,
        masaBerlakuSIM,
        umur: Number(umur),
        telepon,
        status,
        kendaraanAktif: kendaraanAktif || null
      };
      updateSupir(updatedSupir);
      showAlert({
        title: 'Berhasil',
        message: 'Data supir berhasil diperbarui.',
        type: 'success'
      });
    } else {
      const newId = `DRV-${Date.now()}`;
      const newSupir = {
        id: newId,
        nama,
        nomorSIM,
        tipeSIM,
        masaBerlakuSIM,
        umur: Number(umur),
        telepon,
        foto: null,
        pin: '1234', // default PIN
        status,
        kendaraanAktif: kendaraanAktif || null
      };
      addSupir(newSupir);
      showAlert({
        title: 'Berhasil',
        message: 'Supir baru berhasil didaftarkan.',
        type: 'success'
      });
    }
    closeAndResetModal();
  };

  const filteredSupir = supirList.filter(s => {
    const matchesSearch = s.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.nomorSIM.toLowerCase().includes(searchTerm.toLowerCase());

    if (activeFilter === 'Semua') return matchesSearch;
    if (activeFilter === 'Aktif') return matchesSearch && s.status === 'aktif';
    if (activeFilter === 'Cuti') return matchesSearch && s.status === 'cuti';
    if (activeFilter === 'Nonaktif') return matchesSearch && s.status === 'nonaktif';
    return matchesSearch;
  });

  const openEditModal = (driver) => {
    setEditingSupir(driver);
    setNama(driver.nama);
    setNomorSIM(driver.nomorSIM);
    setTipeSIM(driver.tipeSIM);
    setMasaBerlakuSIM(driver.masaBerlakuSIM);
    setUmur(driver.umur);
    setTelepon(driver.telepon);
    setStatus(driver.status);
    setKendaraanAktif(driver.kendaraanAktif || '');
    setIsModalOpen(true);
  };

  const handleDeleteSupirClick = (driverId) => {
    showConfirm({
      title: 'Hapus Supir?',
      message: 'Apakah Anda yakin ingin menghapus supir ini dari database?',
      confirmText: 'Hapus',
      cancelText: 'Batal',
      onConfirm: () => {
        deleteSupir(driverId);
        showAlert({
          title: 'Berhasil',
          message: 'Supir berhasil dihapus.',
          type: 'success'
        });
      }
    });
  };

  const handleResetPIN = (driver) => {
    showConfirm({
      title: 'Reset PIN?',
      message: `Apakah Anda yakin ingin mereset PIN login supir ${driver.nama} menjadi default '1234'?`,
      confirmText: 'Reset PIN',
      cancelText: 'Batal',
      onConfirm: () => {
        const updatedSupir = {
          ...driver,
          pin: '1234'
        };
        updateSupir(updatedSupir);
        showAlert({
          title: 'Berhasil',
          message: 'PIN supir berhasil direset ke "1234".',
          type: 'success'
        });
      }
    });
  };

  return (
    <div className="space-y-8 select-none relative min-h-[80vh] animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-black tracking-tight text-slate-800 bg-gradient-to-r from-slate-800 to-slate-900 bg-clip-text">
            Manajemen Kru Supir
          </h1>
          <p className="text-slate-800 text-sm mt-1 font-bold">
            Daftar pengemudi aktif, kelola akun, kredensial lisensi SIM, serta status penugasan armada.
          </p>
        </div>
        <button 
          onClick={() => {
            setEditingSupir(null);
            setIsModalOpen(true);
          }}
          className="bg-gradient-to-r from-primary to-primary-700 text-white font-bold text-xs uppercase tracking-wider px-5 py-3.5 rounded-xl hover:from-primary-600 hover:to-primary-800 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-md shadow-primary/15 hover:shadow-lg hover:shadow-primary/20 btn-press self-start md:self-auto"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Tambah Supir Baru</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch bg-white/40 backdrop-blur-md p-3.5 rounded-2xl border border-slate-100/80 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[20px]">
            search
          </span>
          <input 
            type="text"
            placeholder="Cari Nama, ID, atau Nomor SIM..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-11 pl-11 pr-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 outline-none shadow-sm font-semibold focus:border-primary transition-all"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 lg:pb-0 no-scrollbar -mx-4 px-4 lg:mx-0 lg:px-0">
          {['Semua', 'Aktif', 'Cuti', 'Nonaktif'].map((tab) => {
            const isActive = activeFilter === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className={`h-11 px-4 rounded-xl font-bold text-[11px] uppercase tracking-wider transition-all duration-255 shrink-0 flex items-center justify-center btn-press
                  ${isActive 
                    ? 'bg-gradient-to-r from-primary to-primary-700 text-white shadow-md shadow-primary/15' 
                    : 'bg-white/80 border border-slate-200/60 text-slate-700 hover:text-slate-950 hover:border-slate-300 hover:bg-white'}`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSupir.map((driver) => {
          const matchedBus = kendaraanList.find(k => k.id === driver.kendaraanAktif);
          const isSimExpired = new Date(driver.masaBerlakuSIM) < new Date();
          const isSimExpiringSoon = !isSimExpired && (new Date(driver.masaBerlakuSIM) - new Date()) / (24 * 60 * 60 * 1000) < 30;

          // Color themes for driver status
          const statusThemes = {
            aktif: {
              border: 'border-l-[5px] border-l-emerald-500',
              glow: 'hover:shadow-[0_12px_30px_rgba(16,185,129,0.08)]',
              avatarBg: 'from-emerald-500 to-teal-600',
            },
            cuti: {
              border: 'border-l-[5px] border-l-amber-500',
              glow: 'hover:shadow-[0_12px_30px_rgba(245,158,11,0.08)]',
              avatarBg: 'from-amber-500 to-orange-600',
            },
            nonaktif: {
              border: 'border-l-[5px] border-l-rose-500',
              glow: 'hover:shadow-[0_12px_30px_rgba(244,63,94,0.08)]',
              avatarBg: 'from-rose-500 to-red-600',
            }
          };

          const theme = statusThemes[driver.status] || statusThemes.aktif;
          
          // Generate initials for driver avatar
          const initials = driver.nama
            ? driver.nama.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
            : 'DR';

          return (
            <div 
              key={driver.id} 
              className={`card-premium p-6 flex flex-col justify-between transition-all duration-300 relative overflow-hidden bg-white ${theme.border} ${theme.glow}`}
            >
              <div>
                {/* Profile Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3.5">
                    {/* Beautiful Avatar Placeholder with initials */}
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${theme.avatarBg} text-white flex items-center justify-center font-display font-bold text-xs shadow-md shadow-slate-900/10`}>
                      {initials}
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-extrabold text-slate-800 tracking-tight leading-tight">
                        {driver.nama}
                      </h3>
                      <span className="font-mono text-[9px] text-slate-800 font-bold uppercase tracking-wider block mt-0.5">
                        {driver.id}
                      </span>
                    </div>
                  </div>
                  <Badge status={getStatusColor(driver.status)} text={driver.status.toUpperCase()} />
                </div>

                {/* Info List */}
                <div className="space-y-2.5 mt-4 text-xs font-semibold text-slate-700 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between text-slate-800">
                    <span className="flex items-center gap-2 text-slate-700 font-bold">
                      <span className="material-symbols-outlined text-[15px]">phone</span>
                      Telepon:
                    </span>
                    <span className="font-extrabold">{driver.telepon}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-slate-800">
                    <span className="flex items-center gap-2 text-slate-700 font-bold">
                      <span className="material-symbols-outlined text-[15px]">badge</span>
                      Kredensial SIM:
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] border border-slate-200">{driver.tipeSIM}</span>
                      <span className="font-mono font-extrabold text-slate-800">{driver.nomorSIM}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-slate-800">
                    <span className="flex items-center gap-2 text-slate-700 font-bold">
                      <span className="material-symbols-outlined text-[15px]">calendar_today</span>
                      Masa Berlaku SIM:
                    </span>
                    <span className={`font-extrabold text-[11px] px-2 py-0.5 rounded-md ${
                      isSimExpired 
                        ? 'text-red-700 bg-red-50 border border-red-200' 
                        : isSimExpiringSoon 
                          ? 'text-amber-900 bg-amber-50 border border-amber-200 animate-pulse' 
                          : 'text-slate-700 bg-slate-50 border border-slate-200'
                    }`}>
                      {driver.masaBerlakuSIM} {isSimExpired && '(EXPIRED)'}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                {/* Assigned bus */}
                <div className="mt-5 pt-3.5 border-t border-dashed border-slate-100 flex justify-between items-center text-xs font-semibold">
                  <span className="text-slate-700 flex items-center gap-1.5 font-bold">
                    <span className="material-symbols-outlined text-[15px]">directions_bus</span>
                    Bus Ditugaskan:
                  </span>
                  {matchedBus ? (
                    <span className="font-mono font-extrabold text-xs text-slate-50 bg-slate-900 px-2.5 py-1.2 rounded-md uppercase tracking-wider border border-slate-800 shadow-sm">
                      {matchedBus.nomorPolisi}
                    </span>
                  ) : (
                    <span className="text-slate-800 font-bold italic bg-slate-50 px-2 py-0.5 rounded border border-slate-200">Belum Ada</span>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-4 pt-3.5 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    onClick={() => handleResetPIN(driver)}
                    className="p-2 text-slate-700 hover:text-primary hover:bg-primary/5 rounded-xl transition-all flex items-center justify-center btn-press border border-transparent hover:border-primary/20 shadow-sm hover:shadow-md"
                    title="Reset PIN Login (1234)"
                  >
                    <span className="material-symbols-outlined text-[18px]">lock_reset</span>
                  </button>
                  <button
                    onClick={() => openEditModal(driver)}
                    className="p-2 text-slate-700 hover:text-primary hover:bg-primary/5 rounded-xl transition-all flex items-center justify-center btn-press border border-transparent hover:border-primary/20 shadow-sm hover:shadow-md"
                    title="Edit Data Supir"
                  >
                    <span className="material-symbols-outlined text-[18px]">edit</span>
                  </button>
                  <button
                    onClick={() => handleDeleteSupirClick(driver.id)}
                    className="p-2 text-slate-800 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all flex items-center justify-center btn-press border border-transparent hover:border-red-200 shadow-sm hover:shadow-md"
                    title="Hapus Supir"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredSupir.length === 0 && (
          <div className="col-span-full text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200/80 shadow-sm animate-fade-in flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-4 border border-slate-100">
              <span className="material-symbols-outlined text-[32px] text-slate-400">group</span>
            </div>
            <h4 className="text-slate-700 font-bold text-sm">Tidak ada supir ditemukan</h4>
            <p className="text-slate-600 text-xs mt-1 max-w-xs mx-auto font-medium">
              Coba sesuaikan kata kunci pencarian Anda atau ubah filter status di atas.
            </p>
          </div>
        )}
      </div>

      {/* Modal Tambah/Edit Supir */}
      {isModalOpen && createPortal(
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-fade-in"
          onClick={closeAndResetModal}
        >
          <form 
            onSubmit={handleSubmitSupir} 
            className="bg-white rounded-2xl border border-slate-100 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div>
                <h2 className="font-display text-base font-bold text-slate-800 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[22px]">badge</span>
                  {editingSupir ? 'Edit Data Supir' : 'Tambah Supir Baru'}
                </h2>
                <p className="text-[11px] text-slate-800 font-bold mt-0.5">
                  {editingSupir ? 'Perbarui informasi data supir yang terdaftar' : 'Daftarkan kru pengemudi bus baru ke dalam database'}
                </p>
              </div>
              <button 
                type="button"
                onClick={closeAndResetModal}
                className="p-1.5 rounded-lg text-slate-800 hover:bg-slate-100 hover:text-slate-900 transition-all flex items-center btn-press"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 overflow-y-auto max-h-[60vh] no-scrollbar">
              {/* Group 1: Profil Supir */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-primary tracking-wider uppercase flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <span className="material-symbols-outlined text-[16px]">person</span>
                  Profil Pengemudi
                </h3>
                
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Nama Lengkap</label>
                  <input 
                    type="text" 
                    placeholder="Contoh: Muhammad Yusuf"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    className="w-full h-11 px-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold outline-none transition-all placeholder:text-slate-400"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">No. Telepon</label>
                    <input 
                      type="tel" 
                      placeholder="Contoh: 0812345678"
                      value={telepon}
                      onChange={(e) => setTelepon(e.target.value)}
                      className="w-full h-11 px-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold outline-none transition-all placeholder:text-slate-400"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Umur (Tahun)</label>
                    <input 
                      type="number" 
                      value={umur}
                      onChange={(e) => setUmur(e.target.value)}
                      className="w-full h-11 px-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold outline-none transition-all"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Group 2: Surat Izin Mengemudi */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-primary tracking-wider uppercase flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <span className="material-symbols-outlined text-[16px]">credit_card</span>
                  Kredensial & Lisensi SIM
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Nomor SIM</label>
                    <input 
                      type="text" 
                      placeholder="Contoh: 1234-5678-9012"
                      value={nomorSIM}
                      onChange={(e) => setNomorSIM(e.target.value)}
                      className="w-full h-11 px-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold outline-none transition-all placeholder:text-slate-400"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Golongan SIM</label>
                    <CustomSelect 
                      value={tipeSIM}
                      onChange={(e) => setTipeSIM(e.target.value)}
                      options={[
                        { value: 'B1 Umum', label: 'B1 Umum' },
                        { value: 'B2 Umum', label: 'B2 Umum' },
                        { value: 'A', label: 'A' }
                      ]}
                      placeholder="Pilih Golongan SIM"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Masa Berlaku SIM</label>
                    <input 
                      type="date" 
                      value={masaBerlakuSIM}
                      onChange={(e) => setMasaBerlakuSIM(e.target.value)}
                      className="w-full h-11 px-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold outline-none transition-all text-slate-700 font-medium"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Status Supir</label>
                    <CustomSelect 
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      options={[
                        { value: 'aktif', label: 'Aktif' },
                        { value: 'cuti', label: 'Cuti' },
                        { value: 'nonaktif', label: 'Nonaktif' }
                      ]}
                      placeholder="Pilih Status"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Bus yang Ditugaskan</label>
                  <CustomSelect 
                    value={kendaraanAktif}
                    onChange={(e) => setKendaraanAktif(e.target.value)}
                    options={[
                      { value: '', label: '-- Tidak Ada --' },
                      ...kendaraanList.map(k => ({ value: k.id, label: `${k.nomorPolisi} - ${k.merk}` }))
                    ]}
                    placeholder="Pilih Bus"
                  />
                </div>
              </div>
            </div>

             {/* Modal Footer */}
             <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex gap-3 justify-end">
               <button 
                 type="button" 
                 onClick={closeAndResetModal}
                 className="h-11 px-5 border border-slate-200 hover:bg-slate-100 text-slate-600 font-bold text-xs uppercase tracking-wider rounded-xl active:scale-[0.98] transition-all btn-press"
               >
                 Batal
               </button>
               <button 
                 type="submit"
                 className="h-11 px-6 bg-primary text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-opacity-90 active:scale-[0.98] transition-all shadow-md hover:shadow-lg shadow-primary/20 btn-press"
               >
                 {editingSupir ? 'Simpan Perubahan' : 'Simpan Supir'}
               </button>
             </div>
          </form>
        </div>,
        document.body
      )}
    </div>
  );
};

export default ManajemenSupir;
