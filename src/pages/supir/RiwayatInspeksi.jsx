import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useNavigate } from 'react-router-dom';

const RiwayatInspeksi = () => {
  const { user } = useAuth();
  const { inspeksiList, getKendaraanById } = useData();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const isAdmin = user?.role === 'admin';
  const myInspeksi = isAdmin ? inspeksiList : inspeksiList.filter(i => i.supirId === user.id);

  const filtered = myInspeksi.filter(i => {
    const k = getKendaraanById(i.kendaraanId);
    const nopol = k?.nomorPolisi || '';
    const matchSearch = nopol.toLowerCase().includes(search.toLowerCase()) || 
                        i.nomorRampCheck.toLowerCase().includes(search.toLowerCase());
    
    let matchFilter = true;
    if (filter !== 'ALL') {
      if (filter === 'LAYAK') {
        matchFilter = i.hasil?.statusFinal === 'LAYAK' || i.hasil?.statusFinal === 'LAYAK JALAN';
      } else {
        matchFilter = i.hasil?.statusFinal === filter;
      }
    }

    const matchStartDate = !startDate || i.tanggal >= startDate;
    const matchEndDate = !endDate || i.tanggal <= endDate;
    
    return matchSearch && matchFilter && matchStartDate && matchEndDate;
  });

  const getStatusConfig = (status) => {
    switch (status) {
      case 'LAYAK':
      case 'LAYAK JALAN':
        return { bar: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700 border-emerald-100', label: 'LAYAK JALAN' };
      case 'PERINGATAN':
        return { bar: 'bg-amber-500', badge: 'bg-amber-50 text-amber-800 border-amber-100', label: 'PERINGATAN' };
      default:
        return { bar: 'bg-red-500', badge: 'bg-red-50 text-red-700 border-red-100', label: 'TIDAK LAYAK' };
    }
  };

  const detailPath = isAdmin ? '/admin/inspeksi/' : '/supir/inspeksi/';

  return (
    <div className="space-y-5 select-none animate-fade-in">
      {/* Header */}
      <div className="flex flex-col space-y-1">
        <h1 className="text-xl sm:text-2xl font-display font-black text-slate-800">
          {isAdmin ? 'Daftar Semua Inspeksi' : 'Riwayat Inspeksi'}
        </h1>
        <p className="text-xs font-semibold text-slate-700">
          {isAdmin ? 'Pantau seluruh catatan ramp check armada' : 'Catatan inspeksi yang pernah Anda lakukan'}
        </p>
      </div>
      
      {/* Search & Filter Card */}
      <div className="card-premium p-5 space-y-4 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-3 material-symbols-outlined text-[20px] text-slate-700 font-semibold">search</span>
            <input 
              type="text" 
              placeholder="Cari plat nomor atau No. Ramp Check..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50/50 border border-slate-200 focus:bg-white text-xs text-slate-800 outline-none transition-all font-semibold"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
            {[
              { id: 'ALL', label: 'Semua' },
              { id: 'LAYAK', label: 'Layak' },
              { id: 'PERINGATAN', label: 'Peringatan' },
              { id: 'TIDAK_LAYAK', label: 'Tidak Layak' }
            ].map(f => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-3.5 h-10 text-xs font-bold rounded-lg uppercase tracking-wider transition-all border whitespace-nowrap btn-press cursor-pointer
                  ${filter === f.id 
                    ? 'bg-primary text-white border-primary shadow-md shadow-primary/15' 
                    : 'bg-white text-slate-700 border-slate-200 hover:text-slate-950 hover:border-slate-300'}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Date Filter Row */}
        <div className="flex flex-wrap items-center gap-3 pt-3.5 border-t border-slate-100 text-xs font-bold">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-slate-700">date_range</span>
            <span className="text-slate-800">Filter Tanggal:</span>
          </div>
          <div className="flex items-center gap-2">
            <input 
              type="date" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-9 px-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:bg-white outline-none font-semibold"
            />
            <span className="text-slate-800 font-extrabold">s.d.</span>
            <input 
              type="date" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="h-9 px-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:bg-white outline-none font-semibold"
            />
          </div>
          {(startDate || endDate) && (
            <button
              type="button"
              onClick={() => { setStartDate(''); setEndDate(''); }}
              className="h-9 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold transition-all btn-press cursor-pointer"
            >
              Hapus Filter Tanggal
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider pl-1">
        Menampilkan {filtered.length} dari {myInspeksi.length} data
      </p>

      {/* List */}
      <div className="space-y-2.5">
        {filtered.map((inspeksi, idx) => {
          const k = getKendaraanById(inspeksi.kendaraanId);
          const sc = getStatusConfig(inspeksi.hasil?.statusFinal);
          return (
            <div 
              key={inspeksi.id} 
              onClick={() => navigate(`${detailPath}${inspeksi.id}`)}
              className="card-premium p-4 flex items-center justify-between cursor-pointer group hover:scale-[1.01]"
            >
              <div className="flex items-center gap-3">
                <div className={`w-1.5 h-10 ${sc.bar} rounded-full shrink-0`} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-extrabold text-slate-800 uppercase tracking-tight">
                      {k?.nomorPolisi || '-'}
                    </span>
                    <span className="text-[9px] font-extrabold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-lg uppercase tracking-wide">
                      {k?.jenisAngkutan || 'Bus'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mt-1">
                    <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                    <span>{inspeksi.tanggal}</span>
                    <span>&bull;</span>
                    <span className="font-mono truncate">{inspeksi.nomorRampCheck}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-bold text-slate-800">{inspeksi.hasil?.skorPersen || 0}%</div>
                </div>
                <span className={`text-[9px] font-bold tracking-wider px-2.5 py-1 rounded-lg border uppercase ${sc.badge}`}>
                  {sc.label}
                </span>
                <span className="material-symbols-outlined text-slate-700 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-200 text-[18px]">
                  chevron_right
                </span>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-14 bg-white/50 backdrop-blur-md rounded-2xl border border-dashed border-slate-200 shadow-sm animate-fade-in-up">
            <span className="material-symbols-outlined text-slate-400 text-[40px] mb-2">search_off</span>
            <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Tidak ada data inspeksi ditemukan</p>
            <p className="text-[11px] text-slate-700 mt-1">Coba ubah filter atau kata kunci pencarian</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RiwayatInspeksi;
