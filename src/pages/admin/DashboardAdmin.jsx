import { useData } from '../../context/DataContext';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const DashboardAdmin = () => {
  const { inspeksiList, kendaraanList, supirList } = useData();
  const navigate = useNavigate();

  const today = new Date().toISOString().split('T')[0];
  
  // KPI Stats - Kumulatif
  const totalInspeksi = inspeksiList.length;
  const layak = inspeksiList.filter(i => i.hasil?.statusFinal === 'LAYAK' || i.hasil?.statusFinal === 'LAYAK JALAN').length;
  const tidakLayak = inspeksiList.filter(i => i.hasil?.statusFinal === 'TIDAK_LAYAK' || i.hasil?.statusFinal === 'TIDAK LAYAK').length;
  const peringatan = inspeksiList.filter(i => i.hasil?.statusFinal === 'PERINGATAN').length;
  const rataSkor = totalInspeksi > 0 
    ? Math.round(inspeksiList.reduce((acc, curr) => acc + (curr.hasil?.skorPersen || 0), 0) / totalInspeksi)
    : 0;
  
  const totalKendaraan = kendaraanList.length;
  const totalSupir = supirList.length;
  const inspeksiHariIni = inspeksiList.filter(i => i.tanggal === today);
  const belumInspeksi = Math.max(0, totalKendaraan - inspeksiHariIni.length);

  // Chart Data (last 7 days)
  const chartData = Array.from({length: 7}).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const insps = inspeksiList.filter(ins => ins.tanggal === dateStr);
    return {
      name: `${d.getDate()}/${d.getMonth()+1}`,
      Layak: insps.filter(ins => ins.hasil?.statusFinal === 'LAYAK' || ins.hasil?.statusFinal === 'LAYAK JALAN').length,
      Peringatan: insps.filter(ins => ins.hasil?.statusFinal === 'PERINGATAN').length,
      TidakLayak: insps.filter(ins => ins.hasil?.statusFinal === 'TIDAK_LAYAK' || ins.hasil?.statusFinal === 'TIDAK LAYAK').length,
    };
  });

  const kpiCards = [
    { 
      label: 'Total Inspeksi', 
      value: totalInspeksi, 
      icon: 'fact_check', 
      color: 'bg-primary/5 text-primary border-primary/20 shadow-sm shadow-primary/5',
      glowClass: 'hover:shadow-[0_12px_30px_rgba(37,99,235,0.08)] hover:border-primary/30'
    },
    { 
      label: 'Layak Jalan', 
      value: layak, 
      icon: 'check_circle', 
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100 shadow-sm shadow-emerald-500/5',
      glowClass: 'hover:shadow-[0_12px_30px_rgba(16,185,129,0.08)] hover:border-emerald-200'
    },
    { 
      label: 'Peringatan', 
      value: peringatan, 
      icon: 'warning', 
      color: 'bg-amber-50 text-amber-600 border-amber-100 shadow-sm shadow-amber-500/5',
      glowClass: 'hover:shadow-[0_12px_30px_rgba(245,158,11,0.08)] hover:border-amber-200'
    },
    { 
      label: 'Tidak Layak', 
      value: tidakLayak, 
      icon: 'cancel', 
      color: 'bg-red-50 text-red-600 border-red-100 shadow-sm shadow-red-500/5',
      glowClass: 'hover:shadow-[0_12px_30px_rgba(239,68,68,0.08)] hover:border-red-200'
    },
    { 
      label: 'Rata-rata Skor', 
      value: `${rataSkor}%`, 
      icon: 'star', 
      color: 'bg-indigo-50 text-indigo-600 border-indigo-100 shadow-sm shadow-indigo-500/5',
      glowClass: 'hover:shadow-[0_12px_30px_rgba(99,102,241,0.08)] hover:border-indigo-200'
    },
  ];

  return (
    <div className="space-y-6 select-none animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
        <div>
          <h1 className="text-2xl font-display font-black text-slate-800">Dashboard Utama</h1>
          <p className="text-xs font-semibold text-slate-800 mt-0.5">Ringkasan statistik kumulatif ramp check armada</p>
        </div>
        <button 
          onClick={() => navigate('/admin/laporan')}
          className="flex items-center text-xs bg-white border border-slate-200 px-4 py-2.5 rounded-xl font-bold text-slate-700 shadow-sm hover:shadow-md hover:-translate-y-0.5 btn-press transition-all gap-2 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">download</span>
          <span>Unduh Laporan</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {kpiCards.map((kpi, idx) => (
          <div 
            key={kpi.label}
            className={`card-premium p-5 shadow-sm hover:scale-[1.02] ${kpi.glowClass} animate-fade-in-up`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${kpi.color}`}>
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  {kpi.icon}
                </span>
              </div>
            </div>
            <p className="text-2xl font-extrabold text-slate-800 font-mono leading-none">{kpi.value}</p>
            <p className="text-[10px] font-extrabold text-slate-800 mt-2 uppercase tracking-widest leading-none">{kpi.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Chart */}
        <div className="lg:col-span-2 card-premium p-5 shadow-sm">
          <h3 className="font-display text-xs font-bold text-slate-800 mb-5 pb-2.5 border-b border-slate-100 flex items-center gap-2 uppercase tracking-wider">
            <span className="material-symbols-outlined text-[18px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>trending_up</span>
            Tren Kelaikan (7 Hari Terakhir)
          </h3>
          <div className="h-64 text-[10px] font-semibold">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} dy={8} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} dx={-8} />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                    borderRadius: '12px', 
                    border: '1px solid #e2e8f0', 
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)',
                    backdropFilter: 'blur(8px)',
                    fontSize: 11,
                    fontWeight: 'bold'
                  }}
                />
                <Line type="monotone" dataKey="Layak" stroke="#10b981" strokeWidth={3} dot={{r: 4, strokeWidth: 2, fill: '#fff'}} activeDot={{r: 6, strokeWidth: 0, fill: '#10b981'}} name="Layak" />
                <Line type="monotone" dataKey="Peringatan" stroke="#f59e0b" strokeWidth={3} dot={{r: 4, strokeWidth: 2, fill: '#fff'}} activeDot={{r: 6, strokeWidth: 0, fill: '#f59e0b'}} name="Peringatan" />
                <Line type="monotone" dataKey="TidakLayak" stroke="#ef4444" strokeWidth={3} dot={{r: 4, strokeWidth: 2, fill: '#fff'}} activeDot={{r: 6, strokeWidth: 0, fill: '#ef4444'}} name="Tidak Layak" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="card-premium p-5 flex flex-col shadow-sm">
          <h3 className="font-display text-xs font-bold text-slate-800 mb-5 pb-2.5 border-b border-slate-100 flex items-center gap-2 uppercase tracking-wider">
            <span className="material-symbols-outlined text-[18px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>analytics</span>
            Ringkasan Armada
          </h3>
          
          <div className="space-y-3.5 flex-1 text-xs font-semibold">
            <div className="flex items-center justify-between p-3.5 bg-slate-50/50 rounded-xl border border-slate-200/50 shadow-inner">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                  <span className="material-symbols-outlined text-[16px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>directions_bus</span>
                </div>
                <span className="text-xs font-bold text-slate-700">Total Armada</span>
              </div>
              <span className="font-extrabold text-sm font-mono text-slate-800">{totalKendaraan}</span>
            </div>
            
            <div className="flex items-center justify-between p-3.5 bg-slate-50/50 rounded-xl border border-slate-200/50 shadow-inner">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                  <span className="material-symbols-outlined text-[16px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>badge</span>
                </div>
                <span className="text-xs font-bold text-slate-700">Supir Terdaftar</span>
              </div>
              <span className="font-extrabold text-sm font-mono text-slate-800">{totalSupir}</span>
            </div>
            
            <div className={`flex items-center justify-between p-3.5 rounded-xl border shadow-inner ${belumInspeksi > 0 ? 'bg-amber-50/20 border-amber-200/50' : 'bg-slate-50/50 border-slate-200/50'}`}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center border ${belumInspeksi > 0 ? 'bg-amber-100 border-amber-200' : 'bg-primary/10 border-primary/20'}">
                  <span className={`material-symbols-outlined text-[16px] ${belumInspeksi > 0 ? 'text-amber-600' : 'text-primary'}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                    pending
                  </span>
                </div>
                <span className={`text-xs font-bold ${belumInspeksi > 0 ? 'text-amber-600' : 'text-slate-700'}`}>Belum Inspeksi</span>
              </div>
              <span className={`font-extrabold text-sm font-mono ${belumInspeksi > 0 ? 'text-amber-600' : 'text-slate-800'}`}>{belumInspeksi}</span>
            </div>
          </div>
          
          <button 
            onClick={() => navigate('/admin/armada')}
            className="w-full mt-5 py-2.5 text-xs text-primary font-bold hover:bg-primary/5 rounded-xl transition-all border border-primary/20 btn-press cursor-pointer shadow-sm"
          >
            Lihat Detail Armada
          </button>
        </div>
      </div>

      {/* Table: Armada Bermasalah */}
      <div className="card-premium p-5 shadow-sm">
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-100">
          <h3 className="font-display text-xs font-bold text-slate-800 flex items-center gap-2 uppercase tracking-wider">
            <span className="material-symbols-outlined text-[18px] text-red-500" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
            Peringatan & Tidak Layak (Hari Ini)
          </h3>
          <span className={`text-[9px] font-bold tracking-wider px-2.5 py-1 rounded-lg border uppercase ${
            (tidakLayak + peringatan) > 0 
              ? 'bg-red-50 text-red-700 border-red-100' 
              : 'bg-emerald-50 text-emerald-700 border-emerald-100'
          }`}>
            {tidakLayak + peringatan} Kendaraan
          </span>
        </div>
        
        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-left text-xs min-w-[600px] font-semibold text-slate-700 border-collapse">
            <thead>
              <tr className="text-slate-800 uppercase tracking-widest text-[9px] border-b border-slate-200">
                <th className="px-4 py-3 pb-4 font-extrabold">No. Polisi</th>
                <th className="px-4 py-3 pb-4 font-extrabold">Trayek</th>
                <th className="px-4 py-3 pb-4 font-extrabold">Supir</th>
                <th className="px-4 py-3 pb-4 font-extrabold">Status</th>
                <th className="px-4 py-3 pb-4 font-extrabold">Sanksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/60">
              {inspeksiHariIni.filter(i => i.hasil?.statusFinal !== 'LAYAK').map(ins => {
                const k = kendaraanList.find(x => x.id === ins.kendaraanId);
                const s = supirList.find(x => x.id === ins.supirId);
                const isDanger = ins.hasil?.statusFinal === 'TIDAK_LAYAK';
                return (
                  <tr 
                    key={ins.id} 
                    className="hover:bg-slate-50/70 cursor-pointer transition-colors"
                    onClick={() => navigate(`/admin/inspeksi/${ins.id}`)}
                  >
                    <td className="px-4 py-3.5 font-mono font-extrabold text-slate-800 uppercase tracking-tight">{k?.nomorPolisi}</td>
                    <td className="px-4 py-3.5 text-slate-700 font-semibold">{k?.trayek}</td>
                    <td className="px-4 py-3.5 font-bold text-slate-800">{s?.nama}</td>
                    <td className="px-4 py-3.5">
                      <span className={`text-[9px] font-bold tracking-wider px-2 py-0.5 rounded-lg border uppercase ${
                        isDanger 
                          ? 'bg-red-50 text-red-700 border-red-100'
                          : 'bg-amber-50 text-amber-800 border-amber-100'
                      }`}>
                        {ins.hasil?.statusFinal === 'TIDAK_LAYAK' ? 'TIDAK LAYAK' : ins.hasil?.statusFinal}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-800 text-[11px] truncate max-w-[180px] font-bold" title={ins.hasil?.sanksi?.replace(/_/g, ' ')}>
                      {ins.hasil?.sanksi?.replace(/_/g, ' ')}
                    </td>
                  </tr>
                );
              })}
              {tidakLayak + peringatan === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-12 text-center">
                    <span className="material-symbols-outlined text-emerald-600 text-[44px] mb-2" style={{ fontVariationSettings: "'FILL' 1" }}>
                      verified
                    </span>
                    <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Tidak ada armada bermasalah hari ini</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardAdmin;
