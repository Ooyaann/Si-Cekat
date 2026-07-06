import { useParams, useNavigate, Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';

const DetailArmada = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { kendaraanList, inspeksiList, getSupirById } = useData();

  const bus = kendaraanList.find(k => k.id === id);

  if (!bus) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center select-none animate-fade-in-up">
        <span className="material-symbols-outlined text-[48px] text-neutral-mid/40 mb-3">directions_bus_off</span>
        <p className="text-neutral-mid mb-4 font-medium">Data armada tidak ditemukan.</p>
        <button 
          onClick={() => navigate('/admin/armada')} 
          className="px-5 py-2.5 bg-primary text-white font-semibold text-sm rounded-lg btn-press shadow-sm"
        >
          Kembali ke Manajemen Armada
        </button>
      </div>
    );
  }

  // Filter inspections for this specific vehicle
  const history = inspeksiList
    .filter(ins => ins.kendaraanId === id)
    .sort((a, b) => new Date(b.waktuSubmit) - new Date(a.waktuSubmit));

  const latestStatus = history.length > 0 ? history[0].hasil.statusFinal : 'BELUM';

  const getStatusBadge = (status) => {
    switch (status) {
      case 'LAYAK':
        return <Badge status="success" text="LAYAK JALAN" />;
      case 'PERINGATAN':
        return <Badge status="warning" text="PERINGATAN" />;
      case 'TIDAK_LAYAK':
        return <Badge status="danger" text="TIDAK LAYAK" />;
      case 'BELUM':
      default:
        return <Badge status="neutral" text="BELUM INSPEKSI" />;
    }
  };

  const checkExpiryStatus = (tglStr) => {
    if (!tglStr) return { label: 'Tidak Ada Data', class: 'text-neutral-400 font-bold italic' };
    const diffDays = Math.ceil((new Date(tglStr) - new Date()) / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 0) {
      return { label: `${tglStr} (KADALUWARSA)`, class: 'text-status-danger font-extrabold' };
    } else if (diffDays <= 30) {
      return { label: `${tglStr} (${diffDays} Hari Lagi)`, class: 'text-status-warning font-bold' };
    }
    return { label: `${tglStr} (Aktif)`, class: 'text-status-success font-bold' };
  };

  return (
    <div className="space-y-6 pb-12 select-none animate-fade-in">
      {/* Top Bar */}
      <div className="flex items-center gap-3">
        <button 
          onClick={() => navigate('/admin/armada')} 
          className="p-1.5 rounded-lg hover:bg-neutral-light text-slate-800 hover:text-neutral-dark transition-colors btn-press"
          aria-label="Kembali"
        >
          <span className="material-symbols-outlined text-[22px]">arrow_back</span>
        </button>
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-extrabold text-neutral-dark">Detail Armada</h1>
          <p className="text-slate-800 text-sm mt-0.5 font-bold">Pantau spesifikasi, masa berlaku dokumen, dan riwayat ramp check bus</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Spec & Documents */}
        <div className="lg:col-span-1 space-y-6">
          {/* General info */}
          <Card className="p-5 bg-white/70 backdrop-blur-md relative overflow-hidden">
            {latestStatus === 'TIDAK_LAYAK' && <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-status-danger"></div>}
            {latestStatus === 'PERINGATAN' && <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-status-warning"></div>}
            {latestStatus === 'LAYAK' && <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-status-success"></div>}
            {latestStatus === 'BELUM' && <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-neutral-400"></div>}

            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[10px] font-mono font-extrabold text-slate-800 bg-neutral-100 px-2 py-0.5 rounded uppercase tracking-wider border border-slate-200">{bus.id}</span>
                <h2 className="font-mono text-xl font-extrabold text-neutral-dark mt-1.5 uppercase tracking-tight">{bus.nomorPolisi}</h2>
              </div>
              {getStatusBadge(latestStatus)}
            </div>

            <div className="space-y-3.5 text-xs font-semibold text-slate-800 mt-5 border-t border-neutral-light pt-4">
              <div className="flex justify-between items-center">
                <span>Nama PO:</span>
                <span className="text-neutral-dark font-extrabold">{bus.namaPO}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Merk & Seri:</span>
                <span className="text-neutral-dark font-extrabold">{bus.merk}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Tahun Pembuatan:</span>
                <span className="text-neutral-dark font-extrabold">{bus.tahun}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Kapasitas:</span>
                <span className="text-neutral-dark font-extrabold">{bus.kapasitas} Kursi</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Jenis Angkutan:</span>
                <span className="text-neutral-dark font-extrabold">{bus.jenisAngkutan}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Lokasi Penempatan:</span>
                <span className="text-neutral-dark font-extrabold">{bus.lokasi || '-'}</span>
              </div>
            </div>
          </Card>

          {/* Documents status */}
          <Card className="p-5 bg-white/70 backdrop-blur-md">
            <h3 className="font-display text-sm font-bold text-neutral-dark mb-4 pb-2 border-b border-neutral-100 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">assignment</span>
              <span>Status Dokumen Wajib</span>
            </h3>

            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-extrabold text-slate-800 uppercase tracking-wider block mb-0.5">KIR / STUK (Masa Berlaku)</span>
                <div className="text-xs font-extrabold text-slate-900 mb-0.5">No: {bus.dokumen?.stuk?.nomor || bus.nomorSTUK || '-'}</div>
                <div className={`text-xs ${checkExpiryStatus(bus.dokumen?.stuk?.berlakuSampai).class}`}>
                  {checkExpiryStatus(bus.dokumen?.stuk?.berlakuSampai).label}
                </div>
              </div>

              <div className="border-t border-dashed border-neutral-light pt-3">
                <span className="text-[10px] font-extrabold text-slate-800 uppercase tracking-wider block mb-0.5">KP Reguler (Masa Berlaku)</span>
                <div className="text-xs font-extrabold text-slate-900 mb-0.5">No: {bus.dokumen?.kpReguler?.nomor || '-'}</div>
                <div className={`text-xs ${checkExpiryStatus(bus.dokumen?.kpReguler?.berlakuSampai).class}`}>
                  {checkExpiryStatus(bus.dokumen?.kpReguler?.berlakuSampai).label}
                </div>
              </div>

              <div className="border-t border-dashed border-neutral-light pt-3">
                <span className="text-[10px] font-extrabold text-slate-800 uppercase tracking-wider block mb-0.5">Asuransi Jasa Raharja</span>
                <div className="text-xs font-extrabold text-slate-900 mb-0.5">No: {bus.dokumen?.asuransi?.nomor || '-'}</div>
                <div className={`text-xs ${checkExpiryStatus(bus.dokumen?.asuransi?.berlakuSampai).class}`}>
                  {checkExpiryStatus(bus.dokumen?.asuransi?.berlakuSampai).label}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Inspeksi History */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-5 bg-white/70 backdrop-blur-md">
            <h3 className="font-display text-sm font-bold text-neutral-dark mb-4 pb-2 border-b border-neutral-100 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">history</span>
              <span>Riwayat Ramp Check ({history.length})</span>
            </h3>

            {history.length === 0 ? (
              <div className="text-center py-12 text-slate-800 font-bold text-xs">
                <span className="material-symbols-outlined text-[36px] text-slate-400 mb-2">find_in_page</span>
                <p>Belum ada riwayat ramp check untuk armada ini.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-semibold text-slate-800 border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-light text-[10px] uppercase text-slate-800 font-extrabold">
                      <th className="py-2.5 pb-2">No. Ramp Check</th>
                      <th className="py-2.5 pb-2">Tanggal</th>
                      <th className="py-2.5 pb-2">Pengemudi</th>
                      <th className="py-2.5 pb-2">Skor</th>
                      <th className="py-2.5 pb-2">Status</th>
                      <th className="py-2.5 pb-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((ins) => {
                      const driver = getSupirById(ins.supirId);
                      return (
                        <tr key={ins.id} className="border-b border-neutral-100 hover:bg-neutral-light/20 transition-colors">
                          <td className="py-3 font-mono font-bold text-neutral-dark uppercase tracking-tight">{ins.nomorRampCheck}</td>
                          <td className="py-3 text-neutral-dark">{ins.tanggal}</td>
                          <td className="py-3 text-neutral-dark font-bold">{driver?.nama || ins.supirId}</td>
                          <td className="py-3 text-neutral-dark font-bold">{ins.hasil.skorPersen}%</td>
                          <td className="py-3">{getStatusBadge(ins.hasil.statusFinal)}</td>
                          <td className="py-3 text-right">
                            <Link 
                              to={`/admin/inspeksi/${ins.id}`} 
                              className="text-primary hover:underline font-bold"
                            >
                              Lihat Detail
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DetailArmada;
