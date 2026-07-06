import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { generatePDF } from '../../utils/pdfGenerator';
import { formItems } from '../../data/formItems';

const DetailInspeksi = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { inspeksiList, getKendaraanById, getSupirById } = useData();
  const { user } = useAuth();

  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState('');
  const [downloadError, setDownloadError] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const inspeksi = inspeksiList.find(i => i.id === id);

  if (!inspeksi) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center select-none animate-fade-in-up">
        <span className="material-symbols-outlined text-[48px] text-neutral-mid/40 mb-3">search_off</span>
        <p className="text-neutral-mid mb-4 font-medium">Data inspeksi tidak ditemukan.</p>
        <button 
          onClick={() => navigate(-1)} 
          className="px-5 py-2.5 bg-primary text-white font-semibold text-sm rounded-lg btn-press shadow-sm"
        >
          Kembali
        </button>
      </div>
    );
  }

  const kendaraan = getKendaraanById(inspeksi.kendaraanId);
  const supir = getSupirById(inspeksi.supirId);
  const hasil = inspeksi.hasil || {};

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    setDownloadStatus('Menyiapkan berkas...');
    setDownloadError(null);
    try {
      await generatePDF(inspeksi, supir, kendaraan, (status) => {
        if (status && status.startsWith('ERROR:')) {
          setDownloadError(status.replace('ERROR:', '').trim());
        } else {
          setDownloadStatus(status || 'Memproses...');
        }
      });
      setTimeout(() => {
        setIsDownloading(false);
        setDownloadStatus('');
      }, 600);
    } catch (err) {
      setDownloadError(err.message || 'Terjadi kesalahan saat memproses PDF.');
    }
  };

  const handlePreviewPDF = async () => {
    setIsDownloading(true);
    setDownloadStatus('Menyiapkan pratinjau...');
    setDownloadError(null);
    try {
      const url = await generatePDF(inspeksi, supir, kendaraan, (status) => {
        if (status && status.startsWith('ERROR:')) {
          setDownloadError(status.replace('ERROR:', '').trim());
        } else {
          setDownloadStatus(status || 'Memproses...');
        }
      }, false);
      setPreviewUrl(url);
      setIsDownloading(false);
      setDownloadStatus('');
    } catch (err) {
      setDownloadError(err.message || 'Terjadi kesalahan saat memproses PDF.');
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'LAYAK':
      case 'LAYAK JALAN':
        return { bar: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-600 border-emerald-100', label: 'LAYAK JALAN' };
      case 'PERINGATAN':
        return { bar: 'bg-amber-500', badge: 'bg-amber-50 text-amber-600 border-amber-100', label: 'PERINGATAN' };
      default:
        return { bar: 'bg-red-500', badge: 'bg-red-50 text-red-600 border-red-100', label: 'TIDAK LAYAK' };
    }
  };

  const sc = getStatusConfig(hasil.statusFinal);

  return (
    <div className="space-y-5 pb-8 select-none animate-fade-in">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate(-1)} 
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-all btn-press"
            aria-label="Kembali"
          >
            <span className="material-symbols-outlined text-[22px]">arrow_back</span>
          </button>
          <div>
            <h1 className="text-lg sm:text-xl font-display font-black text-slate-800">Hasil Inspeksi</h1>
            <p className="font-mono text-xs text-slate-600 uppercase tracking-tight">{inspeksi.nomorRampCheck}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {user?.role === 'supir' && (
            <button 
              onClick={() => {
                const reInspectDraft = {
                  currentStep: 1,
                  formData: {
                    kendaraanId: inspeksi.kendaraanId,
                    tanggal: new Date().toISOString().split('T')[0],
                    lokasiTipe: inspeksi.lokasi?.tipe || 'Pool',
                    lokasiNama: inspeksi.lokasi?.nama || '',
                    seksiI: {},
                    seksiII: {},
                    seksiIII: {},
                    fotoUmum: [],
                    catatan: '',
                    tandaTangan: null,
                    waktuMulai: new Date().toISOString()
                  }
                };
                localStorage.setItem('sicekat_inspeksi_draft', JSON.stringify(reInspectDraft));
                navigate('/supir/inspeksi/baru');
              }}
              className="h-10 px-4 bg-gradient-to-r from-primary to-primary-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md shadow-primary/15 hover:shadow-lg hover:-translate-y-0.5 btn-press transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">replay</span>
              <span className="hidden sm:inline">Inspeksi Ulang</span>
            </button>
          )}
          <button 
            onClick={handlePreviewPDF} 
            disabled={isDownloading}
            className="h-10 px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-wider rounded-xl shadow-sm hover:shadow-md hover:-translate-y-0.5 btn-press transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-slate-500">visibility</span>
            <span>Pratinjau</span>
          </button>
          <button 
            onClick={handleDownloadPDF} 
            disabled={isDownloading}
            className="h-10 px-4 bg-gradient-to-r from-amber-400 to-orange-400 text-slate-900 font-bold text-xs uppercase tracking-wider rounded-xl shadow-md shadow-orange-400/20 hover:shadow-lg hover:-translate-y-0.5 btn-press transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span className="hidden sm:inline">Unduh PDF</span>
          </button>
        </div>
      </div>

      {/* Status Summary */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 shadow-md relative overflow-hidden">
        <div className={`absolute top-0 left-0 w-1.5 h-full ${sc.bar}`} />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pl-2">
          <div className="space-y-2">
            <h2 className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Status Kelayakan Jalan</h2>
            <div className="flex items-center gap-3">
              <span className={`text-[10px] font-bold tracking-wider px-3 py-1 rounded-lg border uppercase ${sc.badge}`}>
                {sc.label}
              </span>
              <span className="font-display text-2xl font-black text-slate-800">{hasil.skorPersen || 0}%</span>
            </div>
            <p className="text-xs font-bold text-slate-800 pt-1.5">
              Sanksi: <span className="text-slate-900 capitalize font-extrabold">{hasil.sanksi?.toLowerCase().replace(/_/g, ' ') || '-'}</span>
            </p>
          </div>
          <div className="flex items-start gap-2.5 bg-slate-50/50 border border-slate-200/50 rounded-xl px-4 py-3 sm:max-w-xs">
            <span className="material-symbols-outlined text-[18px] text-primary mt-0.5 shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>info</span>
            <p className="text-[10px] font-bold text-slate-700 leading-relaxed">
              Persentase dihitung berdasarkan jumlah temuan item kritis dan minor di seluruh seksi pemeriksaan.
            </p>
          </div>
        </div>
      </section>

      {/* Grid: Kendaraan & Pelaksanaan */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Info Kendaraan */}
        <div className="card-premium p-5">
          <h3 className="font-display text-xs font-bold text-slate-800 mb-4 pb-2.5 border-b border-slate-100 flex items-center gap-2 uppercase tracking-wider">
            <span className="material-symbols-outlined text-[18px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>directions_bus</span>
            Detail Kendaraan
          </h3>
          <div className="space-y-3 text-xs font-semibold">
            {[
              ['Nomor Polisi', kendaraan?.nomorPolisi, true],
              ['Merk & Tipe', kendaraan?.merk],
              ['Nama PO', kendaraan?.namaPO || 'PO. Dishub Trans'],
              ['Nomor KP', kendaraan?.dokumen?.kpReguler?.nomor || '-'],
              ['Jenis Angkutan', kendaraan?.jenisAngkutan],
            ].map(([label, value, isMono]) => (
              <div key={label} className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-800">{label}</span>
                <span className={`font-bold text-slate-900 ${isMono ? 'font-mono bg-slate-100 px-2 py-0.5 rounded-lg uppercase text-slate-950 border border-slate-200' : ''}`}>
                  {value || '-'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Info Pelaksanaan */}
        <div className="card-premium p-5">
          <h3 className="font-display text-xs font-bold text-slate-800 mb-4 pb-2.5 border-b border-slate-100 flex items-center gap-2 uppercase tracking-wider">
            <span className="material-symbols-outlined text-[18px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>calendar_today</span>
            Pelaksanaan Cek
          </h3>
          <div className="space-y-3 text-xs font-semibold">
            {[
              ['Tanggal', inspeksi.tanggal],
              ['Pengemudi', supir?.nama || '-'],
              ['Lokasi', inspeksi.lokasi?.nama || '-'],
              ['Waktu', inspeksi.waktuMulai && inspeksi.waktuSubmit ? `${new Date(inspeksi.waktuMulai).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})} - ${new Date(inspeksi.waktuSubmit).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})}` : '-'],
              ['Durasi', inspeksi.durasiDetik ? `${Math.floor(inspeksi.durasiDetik / 60)} mnt ${inspeksi.durasiDetik % 60} dtk` : '-'],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-800">{label}</span>
                <span className="font-bold text-slate-900">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Temuan Masalah */}
      {hasil.itemBermasalah?.length > 0 ? (
        <section className="card-premium p-5 border-red-200/50 bg-red-50/5">
          <h3 className="font-display text-xs font-bold text-red-600 mb-4 pb-2.5 border-b border-red-100/50 flex items-center gap-2 uppercase tracking-wider">
            <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
            Temuan Masalah ({hasil.itemBermasalah.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {hasil.itemBermasalah.map((item, idx) => {
              const getPhotoForItem = (item) => {
                if (item.seksi === 'I') return inspeksi.seksiI?.[item.kode || item.id]?.foto;
                if (item.seksi === 'II') return inspeksi.seksiII?.[item.kode || item.id]?.foto;
                if (item.seksi === 'III') return inspeksi.seksiIII?.[item.kode || item.id]?.foto;
                return null;
              };
              const foto = getPhotoForItem(item);
              return (
                <div key={idx} className="flex gap-3 p-3 bg-red-50/20 border border-red-100 rounded-xl text-xs">
                  {foto && (
                    <div 
                      className="w-14 h-14 rounded-lg border border-red-200/50 overflow-hidden shrink-0 bg-neutral-100 cursor-pointer hover:opacity-90 transition-opacity" 
                      onClick={() => {
                        const newTab = window.open();
                        newTab.document.write(`<img src="${foto}" style="max-width:100%; max-height:100vh; display:block; margin:auto;" />`);
                        newTab.document.title = `Bukti Kerusakan - ${item.label}`;
                      }}
                    >
                      <img src={foto} alt={item.label} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex-1 flex flex-col justify-center min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[9px] text-slate-500 font-bold uppercase tracking-wide">{item.kode || item.id}</span>
                      <span className="px-1.5 py-0.5 bg-red-50 text-red-600 rounded-lg text-[8px] font-bold uppercase tracking-wide border border-red-100">
                        Seksi {item.seksi}
                      </span>
                    </div>
                    <p className="font-bold text-slate-800 text-xs mt-1 leading-tight truncate">{item.label}</p>
                    <p className="text-[10px] text-red-500 font-bold mt-0.5">Bermasalah</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="card-premium p-6 text-center border-emerald-200/50 bg-emerald-50/5">
          <div className="py-4">
            <span className="material-symbols-outlined text-emerald-600 text-[44px] mb-2" style={{ fontVariationSettings: "'FILL' 1" }}>
              verified
            </span>
            <h3 className="font-display text-sm font-bold text-slate-800 uppercase tracking-wider">Semua Komponen Layak Jalan</h3>
            <p className="text-xs text-slate-800 mt-1.5 font-bold max-w-sm mx-auto leading-relaxed">
              Hasil ramp check menunjukkan semua komponen berada dalam kondisi baik dan aman digunakan.
            </p>
          </div>
        </section>
      )}

      {/* Dokumentasi Foto Pendukung */}
      {(() => {
        const fotoOkItems = [];
        const isOkKondisi = (k) => ['ada_berlaku', 'ok', 'ada', 'baik', 'berfungsi'].includes(k);

        ['seksiII', 'seksiIII'].forEach(seksiKey => {
          const seksiData = inspeksi[seksiKey];
          if (!seksiData) return;
          
          const itemsSource = seksiKey === 'seksiII' ? formItems.seksiII : formItems.seksiIII;
          
          Object.entries(seksiData).forEach(([kode, val]) => {
            if (val?.foto && isOkKondisi(val?.kondisi)) {
              let label = kode;
              Object.values(itemsSource).forEach(cat => {
                const found = cat.items.find(i => i.id === kode);
                if (found) label = found.label;
              });
              fotoOkItems.push({ 
                kode, 
                foto: val.foto, 
                label, 
                seksi: seksiKey === 'seksiII' ? 'II' : 'III' 
              });
            }
          });
        });

        if (fotoOkItems.length === 0) return null;

        return (
          <section className="card-premium p-5 border-primary/20 bg-primary/5">
            <h3 className="font-display text-xs font-bold text-primary-700 mb-4 pb-2.5 border-b border-primary/20 flex items-center gap-2 uppercase tracking-wider">
              <span className="material-symbols-outlined text-[18px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>photo_library</span>
              Dokumentasi Foto Pendukung ({fotoOkItems.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {fotoOkItems.map((item, idx) => (
                <div key={idx} className="flex gap-3 p-3 bg-primary/5 border border-primary/20 rounded-xl text-xs animate-fade-in-up">
                  <div 
                    className="w-14 h-14 rounded-lg border border-primary/20 overflow-hidden shrink-0 bg-neutral-100 cursor-pointer hover:opacity-90 transition-opacity" 
                    onClick={() => {
                      const newTab = window.open();
                      newTab.document.write(`<img src="${item.foto}" style="max-width:100%; max-height:100vh; display:block; margin:auto;" />`);
                      newTab.document.title = `Dokumentasi - ${item.label}`;
                    }}
                  >
                    <img src={item.foto} alt={item.label} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[9px] text-slate-600 font-bold uppercase tracking-wide">{item.kode}</span>
                      <span className="px-1.5 py-0.5 bg-primary/10 text-primary rounded-lg text-[8px] font-bold uppercase tracking-wide border border-primary/20">
                        Seksi {item.seksi} (OK)
                      </span>
                    </div>
                    <p className="font-bold text-slate-800 text-xs mt-1 leading-tight truncate">{item.label}</p>
                    <p className="text-[10px] text-emerald-600 font-bold mt-0.5">Kondisi Baik</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })()}

      {/* Catatan & TTD */}
      <section className="card-premium p-5">
        <h3 className="font-display text-xs font-bold text-slate-800 mb-4 pb-2.5 border-b border-slate-100 flex items-center gap-2 uppercase tracking-wider">
          <span className="material-symbols-outlined text-[18px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>assignment_turned_in</span>
          Catatan & Pengesahan
        </h3>
        <div className="space-y-4">
          <div>
            <span className="text-[10px] font-bold text-slate-600 block mb-1.5 uppercase tracking-wider">Catatan Tambahan</span>
            <p className="text-xs font-semibold text-slate-700 bg-slate-50/50 p-4 rounded-xl border border-slate-200 min-h-[50px] leading-relaxed">
              {inspeksi.catatan || 'Tidak ada catatan tambahan.'}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-2.5 gap-4">
            <div>
              <span className="text-[10px] font-bold text-slate-600 block mb-1 uppercase tracking-wider">Pernyataan Pengemudi</span>
              <p className="text-xs font-semibold text-slate-500 leading-relaxed">
                Tanda tangan menyatakan keabsahan pemeriksaan keselamatan yang dilakukan.
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col items-center justify-center w-full sm:w-auto max-w-[180px] shrink-0 shadow-sm">
              <span className="text-[9px] font-extrabold text-slate-600 mb-2 uppercase tracking-widest">{supir?.nama || '-'}</span>
              {inspeksi.tandaTangan ? (
                <img src={inspeksi.tandaTangan} alt="Tanda Tangan" className="h-12 object-contain" />
              ) : (
                <div className="h-12 flex items-center justify-center text-xs text-slate-500 font-medium italic">
                  Tidak ada
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Modal Progress Overlay */}
      {isDownloading && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-neutral-dark/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-2xl border border-neutral-light flex flex-col items-center text-center animate-scale-in">
            {downloadError ? (
              <>
                <span className="material-symbols-outlined text-[44px] text-status-danger mb-3" style={{ fontVariationSettings: "'FILL' 1" }}>error</span>
                <h3 className="font-display text-base font-bold text-neutral-dark mb-2">Gagal Mengunduh PDF</h3>
                <p className="text-xs font-medium text-neutral-mid mb-5 leading-relaxed max-w-xs">{downloadError}</p>
                <div className="flex gap-2 w-full">
                  <button
                    onClick={() => { setIsDownloading(false); setDownloadError(null); }}
                    className="flex-1 py-2.5 bg-neutral-light hover:bg-neutral-light/80 text-neutral-dark font-bold text-xs uppercase tracking-wider rounded-lg transition-all btn-press"
                  >
                    Tutup
                  </button>
                  <button
                    onClick={() => { setDownloadError(null); handleDownloadPDF(); }}
                    className="flex-1 py-2.5 bg-primary hover:bg-primary/90 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-all btn-press"
                  >
                    Coba Lagi
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="relative flex items-center justify-center mb-4">
                  <div className="w-14 h-14 border-[3px] border-primary/15 border-t-primary rounded-full animate-spin" />
                  <span className="material-symbols-outlined text-primary text-[20px] absolute" style={{ fontVariationSettings: "'FILL' 1" }}>
                    directions_bus
                  </span>
                </div>
                <h3 className="font-display text-sm font-bold text-neutral-dark mb-1">Memproses Dokumen</h3>
                <p className="text-xs font-medium text-neutral-mid min-h-[18px]">{downloadStatus}</p>
                <div className="w-full bg-neutral-light h-1.5 rounded-full overflow-hidden mt-4">
                  <div className="h-full w-full animate-shimmer" />
                </div>
              </>
            )}
          </div>
        </div>,
        document.body
      )}

      {/* Modal Preview PDF */}
      {previewUrl && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-neutral-dark/45 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl border border-neutral-light flex flex-col overflow-hidden animate-scale-in">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-neutral-light flex items-center justify-between bg-neutral-light/20 font-semibold">
              <div>
                <h3 className="font-display text-base font-bold text-neutral-dark font-poppins">Pratinjau Formulir Inspeksi</h3>
                <p className="font-mono text-[10px] text-neutral-mid uppercase tracking-tight mt-0.5">{inspeksi.nomorRampCheck}</p>
              </div>
              <button 
                onClick={() => {
                  URL.revokeObjectURL(previewUrl);
                  setPreviewUrl(null);
                }}
                className="p-1.5 rounded-lg hover:bg-neutral-light text-neutral-mid hover:text-neutral-dark transition-colors btn-press"
              >
                <span className="material-symbols-outlined text-[22px]">close</span>
              </button>
            </div>
            {/* Modal Body: PDF iframe */}
            <div className="p-4 bg-neutral-100 flex-1">
              <iframe 
                key={previewUrl}
                src={previewUrl} 
                className="w-full h-[65vh] rounded-xl border border-neutral-200 bg-white shadow-inner"
                title="PDF Preview"
              />
            </div>
            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-neutral-light flex items-center justify-end gap-3 bg-neutral-light/10">
              <button
                onClick={() => {
                  URL.revokeObjectURL(previewUrl);
                  setPreviewUrl(null);
                }}
                className="px-5 py-2.5 bg-white border border-neutral-200 text-neutral-dark hover:bg-slate-50 font-bold text-xs uppercase tracking-wider rounded-lg transition-all btn-press"
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  const a = document.createElement('a');
                  a.href = previewUrl;
                  a.download = `SI-CEKAT_${inspeksi.nomorRampCheck || 'inspeksi'}.pdf`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                }}
                className="px-5 py-2.5 bg-status-warning text-neutral-dark font-bold text-xs uppercase tracking-wider rounded-lg shadow-sm hover:shadow-md transition-all flex items-center gap-1.5 btn-press"
              >
                <span className="material-symbols-outlined text-[18px]">download</span>
                <span>Unduh PDF</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default DetailInspeksi;
