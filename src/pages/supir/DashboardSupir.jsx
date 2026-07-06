import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

const DashboardSupir = () => {
  const { user } = useAuth();
  const { kendaraanList, inspeksiList } = useData();
  const navigate = useNavigate();

  const activeKendaraan = kendaraanList.find(k => k.id === user.kendaraanAktif);
  
  const today = new Date().toISOString().split('T')[0];
  const myInspeksi = inspeksiList.filter(i => i.supirId === user.id);
  const inspeksiHariIni = myInspeksi.find(i => i.tanggal === today);

  // Calculate SIM expiry
  const calculateDaysRemaining = (expiryDate) => {
    if (!expiryDate) return 0;
    const diff = new Date(expiryDate).getTime() - new Date().getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 3600 * 24)));
  };
  const simDaysLeft = calculateDaysRemaining(user?.masaBerlakuSIM);

  const getStatusConfig = (status) => {
    switch (status) {
      case 'LAYAK':
      case 'LAYAK JALAN':
        return { bar: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700 border-emerald-100', label: 'LAYAK JALAN', icon: 'check_circle' };
      case 'PERINGATAN':
        return { bar: 'bg-amber-500', badge: 'bg-amber-50 text-amber-800 border-amber-100', label: 'PERINGATAN', icon: 'warning' };
      default:
        return { bar: 'bg-red-500', badge: 'bg-red-50 text-red-700 border-red-100', label: 'TIDAK LAYAK', icon: 'cancel' };
    }
  };

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Selamat Pagi';
    if (hr < 15) return 'Selamat Siang';
    if (hr < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  };

  return (
    <div className="space-y-6 select-none animate-fade-in">


      {/* Hero Section: Status & CTA */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 shadow-md relative overflow-hidden transition-all duration-300 hover:shadow-lg animate-fade-in-up animation-delay-100">
        <div className={`absolute top-0 left-0 w-1.5 h-full ${inspeksiHariIni ? getStatusConfig(inspeksiHariIni.hasil?.statusFinal).bar : 'bg-amber-500'}`} />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
          <div className="pl-2">
            <h2 className="text-[9px] font-bold text-slate-600 mb-2 uppercase tracking-widest">Status Keberangkatan Hari Ini</h2>
            
            {inspeksiHariIni ? (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-800 border border-emerald-100 shadow-sm">
                  <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    check_circle
                  </span>
                </div>
                <div>
                  <span className="font-display text-base font-bold text-slate-800 block leading-tight">
                    Sudah Inspeksi
                  </span>
                  <span className={`inline-block text-[9px] font-bold tracking-wider px-2.5 py-0.5 rounded-lg border mt-1.5 uppercase ${getStatusConfig(inspeksiHariIni.hasil?.statusFinal).badge}`}>
                    {getStatusConfig(inspeksiHariIni.hasil?.statusFinal).label}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 border border-amber-100 shadow-sm">
                  <span className="animate-ping absolute inline-flex h-4/5 w-4/5 rounded-xl bg-amber-400/20 opacity-75" />
                  <span className="material-symbols-outlined text-amber-500 text-[22px] relative" style={{ fontVariationSettings: "'FILL' 1" }}>
                    warning
                  </span>
                </div>
                <span className="font-display text-base font-bold text-slate-800">
                  Belum Melakukan Inspeksi
                </span>
              </div>
            )}
            
            <p className="text-xs text-slate-700 mt-3 font-bold leading-relaxed">
              {inspeksiHariIni 
                ? 'Terima kasih telah melakukan inspeksi keselamatan sebelum keberangkatan.' 
                : 'Selesaikan inspeksi keselamatan pra-perjalanan untuk mulai bertugas.'}
            </p>
          </div>

          {!inspeksiHariIni ? (
            <button 
              onClick={() => navigate('/supir/inspeksi/baru')}
              className="bg-gradient-to-r from-primary to-primary-700 text-white font-bold text-xs uppercase tracking-wider px-6 py-4 rounded-xl flex items-center justify-center gap-2 w-full md:w-auto shadow-lg shadow-primary/15 hover:shadow-xl hover:shadow-primary/25 btn-press hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">assignment_turned_in</span>
              <span>Mulai Inspeksi Baru</span>
            </button>
          ) : (
            <button 
              onClick={() => navigate(`/supir/inspeksi/${inspeksiHariIni.id}`)}
              className="bg-gradient-to-r from-primary to-primary-700 text-white font-bold text-xs uppercase tracking-wider px-6 py-4 rounded-xl flex items-center justify-center gap-2 w-full md:w-auto shadow-lg shadow-primary/15 hover:shadow-xl hover:shadow-primary/25 btn-press hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">visibility</span>
              <span>Lihat Detail Hasil</span>
            </button>
          )}
        </div>
      </section>

      {/* Bento Grid: Info Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Assigned Bus Card */}
        <div className="card-premium p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shadow-sm">
              <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                directions_bus
              </span>
            </div>
            <span className="bg-slate-100 text-slate-800 font-extrabold text-[9px] uppercase tracking-wider px-2.5 py-1 rounded-lg">
              Armada Aktif
            </span>
          </div>
          <div>
            <h3 className="font-mono text-base font-extrabold text-slate-800 mb-0.5 tracking-tight uppercase">
              {activeKendaraan ? activeKendaraan.nomorPolisi : 'Belum Ditugaskan'}
            </h3>
            <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
              {activeKendaraan ? `${activeKendaraan.merk}` : '-'}
            </p>
          </div>
        </div>

        {/* Route Card */}
        <div className="card-premium p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shadow-sm">
              <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                near_me
              </span>
            </div>
            <span className="bg-slate-100 text-slate-800 font-extrabold text-[9px] uppercase tracking-wider px-2.5 py-1 rounded-lg">
              Rute Trayek
            </span>
          </div>
          <div>
            <h3 className="font-display text-xs font-extrabold text-slate-800 mb-1 uppercase tracking-wide leading-tight">
              {activeKendaraan?.trayek || 'Belum Ditetapkan'}
            </h3>
            <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
              {activeKendaraan?.jenisAngkutan || '-'}
            </p>
          </div>
        </div>

        {/* SIM Expiry Card */}
        <div className={`card-premium p-5 flex flex-col justify-between ${simDaysLeft < 30 ? 'border-amber-200/50 bg-amber-50/20' : ''}`}>
          <div className="flex justify-between items-start mb-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${simDaysLeft < 30 ? 'bg-amber-100 text-amber-600 border-amber-200 animate-pulse' : 'bg-primary/10 text-primary border border-primary/20 shadow-sm'}`}>
              <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                badge
              </span>
            </div>
            <span className={`font-bold text-[9px] uppercase tracking-wider px-2.5 py-1 rounded-lg ${simDaysLeft < 30 ? 'bg-amber-100 text-amber-900 font-extrabold' : 'bg-slate-100 text-slate-800'}`}>
              {simDaysLeft < 30 ? 'Segera Habis' : 'SIM Aktif'}
            </span>
          </div>
          <div>
            <h3 className={`font-mono text-base font-extrabold mb-0.5 ${simDaysLeft < 30 ? 'text-amber-600' : 'text-slate-800'}`}>
              {simDaysLeft} Hari
            </h3>
            <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
              Sisa Masa Berlaku SIM
            </p>
          </div>
        </div>
      </section>

      {/* Mini Trend Chart (AreaChart Gradient) */}
      {(() => {
        const getTrendData = () => {
          return [...myInspeksi]
            .sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal))
            .slice(-5)
            .map(ins => ({
              tanggal: ins.tanggal.split('-').slice(1).join('/'),
              Skor: ins.hasil?.skorPersen || 0
            }));
        };

        const trendData = getTrendData();
        
        if (myInspeksi.length < 2) return null;

        return (
          <section className="card-premium p-5 shadow-sm">
            <h3 className="font-display text-xs font-bold text-slate-800 mb-5 pb-2.5 border-b border-slate-100 flex items-center gap-2 uppercase tracking-wider">
              <span className="material-symbols-outlined text-[18px] text-primary">trending_up</span>
              Tren Skor Kelaikan (5 Inspeksi Terakhir)
            </h3>
            <div className="h-[180px] w-full text-[10px] font-semibold">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trendData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="colorSkor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="tanggal" stroke="#94a3b8" tickLine={false} axisLine={false} dy={8} />
                  <YAxis stroke="#94a3b8" domain={[50, 100]} tickLine={false} axisLine={false} dx={-8} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      borderRadius: '12px', 
                      border: '1px solid #e2e8f0', 
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)',
                      backdropFilter: 'blur(8px)'
                    }}
                    formatter={(value) => [`${value}%`, 'Skor Kelaikan']}
                  />
                  <ReferenceLine y={90} stroke="#ef4444" strokeDasharray="4 4" strokeWidth={1.5} label={{ value: 'Target 90%', fill: '#ef4444', position: 'top', fontSize: 8, fontWeight: 'bold' }} />
                  <Area 
                    type="monotone" 
                    dataKey="Skor" 
                    stroke="#059669" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorSkor)"
                    activeDot={{ r: 6, strokeWidth: 0, fill: '#059669' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
        );
      })()}

      {/* History Section */}
      <section className="flex flex-col gap-3">
        <div className="flex justify-between items-end mb-1 px-1">
          <h2 className="font-display text-[9px] font-bold uppercase tracking-widest text-slate-700">Riwayat Inspeksi Terakhir</h2>
          <button 
            onClick={() => navigate('/supir/riwayat')}
            className="text-xs font-bold text-primary hover:underline transition-all flex items-center gap-0.5 group btn-press cursor-pointer"
          >
            <span>Lihat Semua</span>
            <span className="material-symbols-outlined text-[14px] transition-transform duration-200 group-hover:translate-x-1">arrow_right_alt</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {myInspeksi.slice(0, 3).map((inspeksi, idx) => {
            const sc = getStatusConfig(inspeksi.hasil?.statusFinal);
            const kendaraan = kendaraanList.find(k => k.id === inspeksi.kendaraanId);
            const delays = ['animation-delay-100', 'animation-delay-150', 'animation-delay-200'];
            return (
              <div 
                key={inspeksi.id}
                onClick={() => navigate(`/supir/inspeksi/${inspeksi.id}`)}
                className={`card-premium p-4 flex items-center justify-between cursor-pointer group hover:scale-[1.01] ${delays[idx] || ''}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-1.5 h-10 ${sc.bar} rounded-full`} />
                  <div>
                    <p className="font-mono text-sm font-extrabold text-slate-800 uppercase tracking-tight">
                      {kendaraan?.nomorPolisi || inspeksi.kendaraanId}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-600 mt-0.5">
                      {inspeksi.tanggal} &bull; {inspeksi.nomorRampCheck}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-[9px] font-bold tracking-wider px-2.5 py-1 rounded-lg border uppercase ${sc.badge}`}>
                    {sc.label}
                  </span>
                  <span className="material-symbols-outlined text-slate-500 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-200 text-[18px]">
                    chevron_right
                  </span>
                </div>
              </div>
            );
          })}

          {myInspeksi.length === 0 && (
            <div className="text-center py-10 bg-white/50 backdrop-blur-md rounded-2xl border border-dashed border-slate-200 shadow-sm">
              <span className="material-symbols-outlined text-slate-300 text-[40px] mb-2">
                assignment_late
              </span>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Belum ada riwayat inspeksi</p>
              <p className="text-[11px] text-slate-600 mt-1">Mulai inspeksi pertama Anda hari ini sebelum bertugas</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default DashboardSupir;
