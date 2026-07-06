import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { CustomSelect } from '../../components/common/CustomSelect';
import { useDialog } from '../../context/DialogContext';

const ManajemenArmada = () => {
  const { kendaraanList, addKendaraan, updateKendaraan, deleteKendaraan, inspeksiList } = useData();
  const { showAlert, showConfirm } = useDialog();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('Semua');
  const [selectedYear, setSelectedYear] = useState('Semua');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBus, setEditingBus] = useState(null);

  // Form states
  const [nomorPolisi, setNomorPolisi] = useState('');
  const [nomorSTUK, setNomorSTUK] = useState('');
  const [namaPO, setNamaPO] = useState('');
  const [merk, setMerk] = useState('');
  const [tahun, setTahun] = useState(new Date().getFullYear());
  const [kapasitas, setKapasitas] = useState(40);
  const [jenisAngkutan, setJenisAngkutan] = useState('AKAP');
  const [trayek, setTrayek] = useState('');
  const [lokasi, setLokasi] = useState('Pool Jakarta Utama');

  // Menentukan status kelaikan kendaraan dari hasil inspeksi terakhir
  const getKelaikanStatus = (kendaraanId) => {
    const inspeksiKendaraan = inspeksiList
      .filter(i => i.kendaraanId === kendaraanId)
      .sort((a, b) => new Date(b.waktuSubmit) - new Date(a.waktuSubmit));

    if (inspeksiKendaraan.length === 0) return 'BELUM';
    return inspeksiKendaraan[0].hasil.statusFinal; // LAYAK, PERINGATAN, atau TIDAK_LAYAK
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'LAYAK':
      case 'LAYAK JALAN':
        return 'success';
      case 'PERINGATAN':
        return 'warning';
      case 'TIDAK_LAYAK':
      case 'TIDAK LAYAK':
        return 'danger';
      case 'BELUM':
      default:
        return 'neutral';
    }
  };

  const closeAndResetModal = () => {
    setIsModalOpen(false);
    setEditingBus(null);
    setNomorPolisi('');
    setNomorSTUK('');
    setNamaPO('');
    setMerk('');
    setTahun(new Date().getFullYear());
    setKapasitas(40);
    setJenisAngkutan('AKAP');
    setTrayek('');
    setLokasi('Pool Jakarta Utama');
  };

  const handleSubmitKendaraan = (e) => {
    e.preventDefault();
    if (editingBus) {
      const updatedKendaraan = {
        ...editingBus,
        nomorPolisi,
        nomorSTUK,
        namaPO,
        merk,
        tahun: Number(tahun),
        kapasitas: Number(kapasitas),
        jenisAngkutan,
        trayek,
        lokasi,
        dokumen: {
          ...editingBus.dokumen,
          stuk: { 
            ...(editingBus.dokumen?.stuk || {}), 
            nomor: nomorSTUK 
          }
        }
      };
      updateKendaraan(updatedKendaraan);
      showAlert({
        title: 'Berhasil',
        message: 'Data kendaraan berhasil diperbarui.',
        type: 'success'
      });
    } else {
      const newId = `KND-${Date.now()}`;
      const newKendaraan = {
        id: newId,
        nomorPolisi,
        nomorSTUK,
        namaPO,
        merk,
        tahun: Number(tahun),
        kapasitas: Number(kapasitas),
        jenisAngkutan,
        trayek,
        status: 'aktif',
        lokasi,
        dokumen: {
          stuk: { nomor: nomorSTUK, berlakuSampai: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
          kpReguler: { nomor: `KP-${Date.now()}`, berlakuSampai: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
          asuransi: { nomor: `INS-${Date.now()}`, berlakuSampai: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] }
        }
      };
      addKendaraan(newKendaraan);
      showAlert({
        title: 'Berhasil',
        message: 'Kendaraan baru berhasil didaftarkan.',
        type: 'success'
      });
    }
    closeAndResetModal();
  };

  const openEditModal = (bus) => {
    setEditingBus(bus);
    setNomorPolisi(bus.nomorPolisi);
    setNomorSTUK(bus.nomorSTUK || bus.dokumen?.stuk?.nomor || '');
    setNamaPO(bus.namaPO);
    setMerk(bus.merk);
    setTahun(bus.tahun);
    setKapasitas(bus.kapasitas);
    setJenisAngkutan(bus.jenisAngkutan);
    setTrayek(bus.trayek);
    setLokasi(bus.lokasi || 'Pool Jakarta Utama');
    setIsModalOpen(true);
  };

  const handleDeleteKendaraanClick = (busId) => {
    showConfirm({
      title: 'Hapus Kendaraan?',
      message: 'Apakah Anda yakin ingin menghapus kendaraan ini dari database?',
      confirmText: 'Hapus',
      cancelText: 'Batal',
      onConfirm: () => {
        deleteKendaraan(busId);
        showAlert({
          title: 'Berhasil',
          message: 'Kendaraan berhasil dihapus.',
          type: 'success'
        });
      }
    });
  };

  const uniqueYears = ['Semua', ...new Set(kendaraanList.map(k => k.tahun?.toString()).filter(Boolean))].sort((a, b) => b - a);

  const filteredKendaraan = kendaraanList.filter(k => {
    const matchesSearch = k.nomorPolisi.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          k.namaPO.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          k.merk.toLowerCase().includes(searchTerm.toLowerCase());
    
    const status = getKelaikanStatus(k.id);
    const matchesYear = selectedYear === 'Semua' || k.tahun?.toString() === selectedYear;

    if (activeFilter === 'Semua') return matchesSearch && matchesYear;
    if (activeFilter === 'Layak') return matchesSearch && matchesYear && (status === 'LAYAK' || status === 'LAYAK JALAN');
    if (activeFilter === 'Peringatan') return matchesSearch && matchesYear && status === 'PERINGATAN';
    if (activeFilter === 'Tidak Layak') return matchesSearch && matchesYear && (status === 'TIDAK_LAYAK' || status === 'TIDAK LAYAK');
    if (activeFilter === 'Belum Inspeksi') return matchesSearch && matchesYear && status === 'BELUM';
    return matchesSearch && matchesYear;
  });

  const yearStats = (() => {
    const busesForYear = kendaraanList.filter(k => selectedYear === 'Semua' || k.tahun?.toString() === selectedYear);
    let layak = 0;
    let tidakLayak = 0;
    let peringatan = 0;
    let belum = 0;
    
    busesForYear.forEach(k => {
      const status = getKelaikanStatus(k.id);
      if (status === 'LAYAK' || status === 'LAYAK JALAN') layak++;
      else if (status === 'TIDAK_LAYAK' || status === 'TIDAK LAYAK') tidakLayak++;
      else if (status === 'PERINGATAN') peringatan++;
      else belum++;
    });
    
    return { total: busesForYear.length, layak, tidakLayak, peringatan, belum };
  })();

  return (
    <div className="space-y-8 select-none relative min-h-[80vh] animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-black tracking-tight text-slate-800 bg-gradient-to-r from-slate-800 to-slate-900 bg-clip-text">
            Manajemen Armada Bus
          </h1>
          <p className="text-slate-800 text-sm mt-1 font-bold">
            Daftarkan kendaraan baru, pantau status kelaikan jalan (Ramp Check), serta kelola berkas dokumen legalitas setiap bus.
          </p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-gradient-to-r from-primary to-primary-700 text-white font-bold text-xs uppercase tracking-wider px-5 py-3.5 rounded-xl hover:from-primary-600 hover:to-primary-800 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-md shadow-primary/15 hover:shadow-lg hover:shadow-primary/20 btn-press self-start md:self-auto"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Tambah Bus Baru</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch bg-white/40 backdrop-blur-md p-3.5 rounded-2xl border border-slate-100/80 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3 flex-grow max-w-xl">
          <div className="relative flex-grow">
            <span className="material-symbols-outlined text-slate-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[20px]">
              search
            </span>
            <input 
              type="text"
              placeholder="Cari Plat Nomor, PO, atau tipe bus..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-11 pl-11 pr-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 outline-none shadow-sm font-semibold focus:border-primary transition-all"
            />
          </div>

          <div className="w-full sm:w-44 shrink-0">
            <CustomSelect
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              options={uniqueYears.map(yr => ({ value: yr, label: yr === 'Semua' ? 'Semua Tahun' : `Tahun ${yr}` }))}
              placeholder="Filter Tahun"
              heightClass="h-11"
            />
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 lg:pb-0 no-scrollbar -mx-4 px-4 lg:mx-0 lg:px-0">
          {['Semua', 'Layak', 'Peringatan', 'Tidak Layak', 'Belum Inspeksi'].map((tab) => {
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

      {/* Ringkasan Statistik Tahun */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5 bg-slate-50 p-4 rounded-2xl border border-slate-100">
        <div className="bg-white p-3 border border-slate-200/60 rounded-xl shadow-sm flex flex-col justify-center">
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Total Armada ({selectedYear === 'Semua' ? 'Semua Tahun' : selectedYear})</span>
          <span className="text-lg font-display font-black text-slate-800 mt-1">{yearStats.total} Bus</span>
        </div>
        <div className="bg-white p-3 border border-slate-200/60 rounded-xl shadow-sm flex flex-col justify-center border-l-4 border-l-emerald-500">
          <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-wider">Laik Jalan</span>
          <span className="text-lg font-display font-black text-emerald-700 mt-1">{yearStats.layak} Bus</span>
        </div>
        <div className="bg-white p-3 border border-slate-200/60 rounded-xl shadow-sm flex flex-col justify-center border-l-4 border-l-amber-500">
          <span className="text-[9px] font-bold text-amber-600 uppercase tracking-wider">Peringatan</span>
          <span className="text-lg font-display font-black text-amber-700 mt-1">{yearStats.peringatan} Bus</span>
        </div>
        <div className="bg-white p-3 border border-slate-200/60 rounded-xl shadow-sm flex flex-col justify-center border-l-4 border-l-rose-500">
          <span className="text-[9px] font-bold text-rose-600 uppercase tracking-wider">Tidak Laik</span>
          <span className="text-lg font-display font-black text-rose-700 mt-1">{yearStats.tidakLayak} Bus</span>
        </div>
        <div className="bg-white p-3 border border-slate-200/60 rounded-xl shadow-sm flex flex-col justify-center border-l-4 border-l-slate-400 col-span-2 sm:col-span-1">
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Belum Inspeksi</span>
          <span className="text-lg font-display font-black text-slate-600 mt-1">{yearStats.belum} Bus</span>
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredKendaraan.map((bus) => {
          const status = getKelaikanStatus(bus.id);
          const badgeType = getStatusColor(status);
          const displayStatus = status === 'BELUM' ? 'Belum Inspeksi' : status.replace('_', ' ');

          // Color themes for borders and subtle glowing effects
          const statusThemes = {
            LAYAK: {
              border: 'border-l-[5px] border-l-emerald-500',
              glow: 'hover:shadow-[0_12px_30px_rgba(16,185,129,0.08)]',
              text: 'text-emerald-600'
            },
            PERINGATAN: {
              border: 'border-l-[5px] border-l-amber-500',
              glow: 'hover:shadow-[0_12px_30px_rgba(245,158,11,0.08)]',
              text: 'text-amber-600'
            },
            TIDAK_LAYAK: {
              border: 'border-l-[5px] border-l-rose-500',
              glow: 'hover:shadow-[0_12px_30px_rgba(244,63,94,0.08)]',
              text: 'text-rose-600'
            },
            BELUM: {
              border: 'border-l-[5px] border-l-slate-400',
              glow: 'hover:shadow-[0_12px_30px_rgba(148,163,184,0.06)]',
              text: 'text-slate-500'
            }
          };

          const theme = statusThemes[status] || statusThemes.BELUM;

          return (
            <div 
              key={bus.id} 
              className={`card-premium p-6 flex flex-col justify-between transition-all duration-300 relative overflow-hidden group bg-white ${theme.border} ${theme.glow}`}
            >
              {/* Card Watermark for modern feel */}
              <div className="absolute right-[-10px] bottom-[-10px] text-slate-100/40 pointer-events-none group-hover:text-slate-100/60 transition-colors duration-300">
                <span className="material-symbols-outlined text-[100px] select-none">directions_bus</span>
              </div>

              <div className="relative z-10">
                {/* PO Name and Badge */}
                 <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-extrabold text-slate-800 uppercase tracking-widest block mb-1">
                      {bus.namaPO}
                    </span>
                    <h3 className="font-mono text-base font-black text-slate-800 tracking-tight uppercase">
                      <Link 
                        to={`/admin/armada/${bus.id}`} 
                        className="inline-flex items-center gap-1 bg-slate-900 text-slate-50 hover:bg-primary-900 px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider shadow-sm transition-colors border border-slate-800"
                      >
                        <span>{bus.nomorPolisi}</span>
                        <span className="material-symbols-outlined text-[12px] text-slate-300">open_in_new</span>
                      </Link>
                    </h3>
                  </div>
                  <Badge status={badgeType} text={displayStatus} />
                </div>

                {/* Specs list */}
                <div className="space-y-2.5 text-xs font-semibold text-slate-700 border-t border-slate-100 pt-4 mt-4">
                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-1.5 text-slate-855 font-bold">
                      <span className="material-symbols-outlined text-[14px]">local_offer</span>
                      Merk / Tipe:
                    </span>
                    <span className="text-slate-900 font-extrabold">{bus.merk}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-1.5 text-slate-855 font-bold">
                      <span className="material-symbols-outlined text-[14px]">alt_route</span>
                      Trayek Utama:
                    </span>
                    <span className="text-slate-900 font-extrabold">{bus.trayek}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-1.5 text-slate-855 font-bold">
                      <span className="material-symbols-outlined text-[14px]">commute</span>
                      Jenis Layanan:
                    </span>
                    <span className="text-slate-900 font-extrabold">{bus.jenisAngkutan}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-1.5 text-slate-855 font-bold">
                      <span className="material-symbols-outlined text-[14px]">airline_seat_recline_normal</span>
                      Kapasitas:
                    </span>
                    <span className="text-slate-900 font-extrabold">{bus.kapasitas} Kursi</span>
                  </div>
                </div>
              </div>

              <div className="relative z-10 mt-6 pt-3.5 border-t border-slate-100 flex justify-between items-center">
                <span className="text-[10px] text-slate-700 font-extrabold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-slate-500">location_on</span>
                  {bus.lokasi || 'Pool Utama'}
                </span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => openEditModal(bus)}
                    className="p-2 text-slate-700 hover:text-primary hover:bg-primary/5 rounded-xl transition-all flex items-center justify-center btn-press border border-transparent hover:border-primary/20 shadow-sm hover:shadow-md"
                    title="Edit Armada"
                  >
                    <span className="material-symbols-outlined text-[18px]">edit</span>
                  </button>
                  <button
                    onClick={() => handleDeleteKendaraanClick(bus.id)}
                    className="p-2 text-slate-800 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all flex items-center justify-center btn-press border border-transparent hover:border-red-200 shadow-sm hover:shadow-md"
                    title="Hapus Armada"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredKendaraan.length === 0 && (
          <div className="col-span-full text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200/80 shadow-sm animate-fade-in flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-4 border border-slate-100">
              <span className="material-symbols-outlined text-[32px] text-slate-400">directions_bus</span>
            </div>
            <h4 className="text-slate-700 font-bold text-sm">Tidak ada armada ditemukan</h4>
            <p className="text-slate-600 text-xs mt-1 max-w-xs mx-auto font-medium">
              Coba sesuaikan kata kunci pencarian Anda atau ubah filter kelaikan di atas.
            </p>
          </div>
        )}
      </div>

      {/* Modal Tambah/Edit Kendaraan */}
      {isModalOpen && createPortal(
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-fade-in"
          onClick={closeAndResetModal}
        >
          <form 
            onSubmit={handleSubmitKendaraan} 
            className="bg-white rounded-2xl border border-slate-100 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div>
                <h2 className="font-display text-base font-bold text-slate-800 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[22px]">directions_bus</span>
                  {editingBus ? 'Edit Data Kendaraan' : 'Tambah Kendaraan Baru'}
                </h2>
                <p className="text-[11px] text-slate-800 font-bold mt-0.5">
                  {editingBus ? 'Perbarui spesifikasi dan informasi armada' : 'Daftarkan bus baru ke dalam sistem monitoring kelaikan'}
                </p>
              </div>
              <button 
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-800 hover:bg-slate-100 hover:text-slate-900 transition-all flex items-center btn-press"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 overflow-y-auto max-h-[60vh] no-scrollbar">
              {/* Group 1: Identifikasi Kendaraan */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-primary tracking-wider uppercase flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <span className="material-symbols-outlined text-[16px]">badge</span>
                  Identifikasi Kendaraan
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">No. Polisi (Plat)</label>
                    <input 
                      type="text" 
                      placeholder="Contoh: B 1234 ABC"
                      value={nomorPolisi}
                      onChange={(e) => setNomorPolisi(e.target.value.toUpperCase())}
                      className="w-full h-11 px-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold outline-none transition-all placeholder:text-slate-400"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">No. KIR / STUK</label>
                    <input 
                      type="text" 
                      placeholder="Contoh: KIR-JKT-12345"
                      value={nomorSTUK}
                      onChange={(e) => setNomorSTUK(e.target.value.toUpperCase())}
                      className="w-full h-11 px-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold outline-none transition-all placeholder:text-slate-400"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Nama PO (Perusahaan Otobus)</label>
                  <input 
                    type="text" 
                    placeholder="Contoh: PO. Sinar Jaya"
                    value={namaPO}
                    onChange={(e) => setNamaPO(e.target.value)}
                    className="w-full h-11 px-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold outline-none transition-all placeholder:text-slate-400"
                    required
                  />
                </div>
              </div>

              {/* Group 2: Spesifikasi Armada */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-primary tracking-wider uppercase flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <span className="material-symbols-outlined text-[16px]">build</span>
                  Spesifikasi & Rute
                </h3>
                
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Merk & Tipe Bus</label>
                  <input 
                    type="text" 
                    placeholder="Contoh: Hino RK8 / Mercedes OH 1626"
                    value={merk}
                    onChange={(e) => setMerk(e.target.value)}
                    className="w-full h-11 px-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold outline-none transition-all placeholder:text-slate-400"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Tahun Pembuatan</label>
                    <input 
                      type="number" 
                      value={tahun}
                      onChange={(e) => setTahun(e.target.value)}
                      className="w-full h-11 px-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold outline-none transition-all"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Kapasitas Kursi</label>
                    <input 
                      type="number" 
                      value={kapasitas}
                      onChange={(e) => setKapasitas(e.target.value)}
                      className="w-full h-11 px-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold outline-none transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Jenis Angkutan</label>
                    <CustomSelect 
                      value={jenisAngkutan}
                      onChange={(e) => setJenisAngkutan(e.target.value)}
                      options={[
                        { value: 'AKAP', label: 'AKAP (Antar Kota)' },
                        { value: 'AKDP', label: 'AKDP (Dalam Provinsi)' },
                        { value: 'Pariwisata', label: 'Pariwisata' }
                      ]}
                      placeholder="Pilih Jenis Angkutan"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Lokasi Penempatan</label>
                    <CustomSelect 
                      value={lokasi}
                      onChange={(e) => setLokasi(e.target.value)}
                      options={[
                        { value: 'Pool Jakarta Utama', label: 'Pool Jakarta Utama' },
                        { value: 'Pool Bandung Timur', label: 'Pool Bandung Timur' },
                        { value: 'Terminal Merak', label: 'Terminal Merak' }
                      ]}
                      placeholder="Pilih Lokasi"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Trayek Operasional</label>
                  <input 
                    type="text" 
                    placeholder="Contoh: Jakarta - Yogyakarta"
                    value={trayek}
                    onChange={(e) => setTrayek(e.target.value)}
                    className="w-full h-11 px-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold outline-none transition-all placeholder:text-slate-400"
                    required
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
                 className="h-11 px-6 bg-primary text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-primary-700 active:scale-[0.98] transition-all shadow-md hover:shadow-lg shadow-primary/20 btn-press"
               >
                 {editingBus ? 'Simpan Perubahan' : 'Simpan Armada'}
               </button>
             </div>
          </form>
        </div>,
        document.body
      )}
    </div>
  );
};

export default ManajemenArmada;
