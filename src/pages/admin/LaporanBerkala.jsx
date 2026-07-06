import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { useDialog } from '../../context/DialogContext';
import { CustomSelect } from '../../components/common/CustomSelect';
import * as XLSX from 'xlsx';
import { formItems } from '../../data/formItems';

const LaporanBerkala = () => {
  const { inspeksiList, kendaraanList, supirList } = useData();
  const { showAlert } = useDialog();

  // Helper to split brand and model
  const getBrandAndModel = (merkString) => {
    if (!merkString) return { brand: '-', model: '-' };
    const parts = merkString.trim().split(' ');
    const brand = parts[0];
    const model = parts.slice(1).join(' ') || '-';
    return { brand, model };
  };

  // List of all 31 items
  const allInspectionItems = [
    ...formItems.seksiI.map(item => ({ id: item.id, label: item.label, seksi: 'I' })),
    ...Object.values(formItems.seksiII).flatMap(cat => cat.items.map(item => ({ id: item.id, label: item.label, seksi: 'II' }))),
    ...Object.values(formItems.seksiIII).flatMap(cat => cat.items.map(item => ({ id: item.id, label: item.label, seksi: 'III' })))
  ];

  // Default date range: 30 days ago to today
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  // Filter States
  const [selectedPO, setSelectedPO] = useState('Semua');
  const [selectedBrand, setSelectedBrand] = useState('Semua');
  const [selectedModel, setSelectedModel] = useState('Semua');
  const [selectedYear, setSelectedYear] = useState('Semua');
  const [selectedDriver, setSelectedDriver] = useState('Semua');
  const [selectedStatus, setSelectedStatus] = useState('Semua');

  // Dynamic filter values
  const uniquePOs = ['Semua', ...new Set(kendaraanList.map(k => k.namaPO).filter(Boolean))];
  const uniqueBrands = ['Semua', ...new Set(kendaraanList.map(k => getBrandAndModel(k.merk).brand).filter(Boolean))];
  const uniqueModels = ['Semua', ...new Set(kendaraanList.map(k => getBrandAndModel(k.merk).model).filter(Boolean))];
  const uniqueYears = ['Semua', ...new Set(kendaraanList.map(k => k.tahun?.toString()).filter(Boolean))].sort();
  const uniqueDrivers = ['Semua', ...new Set(supirList.map(s => s.nama).filter(Boolean))];

  // Filter Logic
  const filteredData = inspeksiList.filter(ins => {
    const withinDate = ins.tanggal >= startDate && ins.tanggal <= endDate;
    if (!withinDate) return false;

    const bus = kendaraanList.find(k => k.id === ins.kendaraanId);
    const driver = supirList.find(s => s.id === ins.supirId);

    // PO
    const matchesPO = selectedPO === 'Semua' || bus?.namaPO === selectedPO;
    if (!matchesPO) return false;

    // Brand
    const { brand, model } = getBrandAndModel(bus?.merk);
    const matchesBrand = selectedBrand === 'Semua' || brand === selectedBrand;
    if (!matchesBrand) return false;

    // Model
    const matchesModel = selectedModel === 'Semua' || model === selectedModel;
    if (!matchesModel) return false;

    // Tahun
    const matchesYear = selectedYear === 'Semua' || bus?.tahun?.toString() === selectedYear;
    if (!matchesYear) return false;

    // Driver
    const matchesDriver = selectedDriver === 'Semua' || driver?.nama === selectedDriver;
    if (!matchesDriver) return false;

    // Status
    const matchesStatus = selectedStatus === 'Semua' || ins.hasil?.statusFinal === selectedStatus;
    if (!matchesStatus) return false;

    return true;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'LAYAK':
      case 'LAYAK JALAN':
        return 'success';
      case 'PERINGATAN':
        return 'warning';
      default:
        return 'danger';
    }
  };

  const getStatusLabel = (status) => {
    return status === 'LAYAK' || status === 'LAYAK JALAN' ? 'LAYAK JALAN' : status.replace('_', ' ');
  };

  // Helper for component status
  const getComponentStatus = (ins, item) => {
    const sectionData = ins[`seksi${item.seksi}`];
    const val = sectionData?.[item.id];
    if (!val || val.kondisi === undefined) return { label: '-', class: 'text-slate-400' };
    const isOk = ['ada_berlaku', 'ok', 'ada', 'baik', 'berfungsi'].includes(val.kondisi);
    if (isOk) {
      return { label: 'Sesuai', class: 'text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-105 font-extrabold' };
    } else {
      return { label: 'Gagal', class: 'text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-105 font-extrabold' };
    }
  };

  // CSV Escaping
  const escapeCSV = (val) => {
    const str = String(val === null || val === undefined ? '' : val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredData.length === 0) {
      showAlert({
        title: 'Ekspor Gagal',
        message: 'Tidak ada data laporan keselamatan pada filter yang dipilih.',
        type: 'error'
      });
      return;
    }

    let headers = [
      'Tanggal Pengecekan',
      'Merk',
      'Model',
      'Tahun Pembuatan',
      'Plat Nomor',
      'Nama PO',
      'Nama Sopir',
      'Score Kelayakan (%)',
      'Status',
      'Keterangan'
    ];

    allInspectionItems.forEach(item => {
      headers.push(`[${item.id}] ${item.label}`);
    });

    let csvContent = '\uFEFF'; // BOM
    csvContent += headers.map(escapeCSV).join(',') + '\n';

    filteredData.forEach(ins => {
      const bus = kendaraanList.find(k => k.id === ins.kendaraanId);
      const driver = supirList.find(s => s.id === ins.supirId);
      const { brand, model } = getBrandAndModel(bus?.merk);

      const row = [
        ins.tanggal,
        brand,
        model,
        bus?.tahun || '',
        bus?.nomorPolisi || '',
        bus?.namaPO || '',
        driver?.nama || '',
        ins.hasil.skorPersen,
        getStatusLabel(ins.hasil.statusFinal),
        ins.catatan || ins.hasil.sanksi.replace(/_/g, ' ')
      ];

      allInspectionItems.forEach(item => {
        const comp = getComponentStatus(ins, item);
        row.push(comp.label);
      });

      csvContent += row.map(escapeCSV).join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `REKAP_INSPEKSI_${startDate}_TO_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Export to Excel
  const handleExportExcel = () => {
    if (filteredData.length === 0) {
      showAlert({
        title: 'Ekspor Gagal',
        message: 'Tidak ada data laporan keselamatan pada filter yang dipilih.',
        type: 'error'
      });
      return;
    }

    const rows = filteredData.map(ins => {
      const bus = kendaraanList.find(k => k.id === ins.kendaraanId);
      const driver = supirList.find(s => s.id === ins.supirId);
      const { brand, model } = getBrandAndModel(bus?.merk);

      const rowObj = {
        'Tanggal Pengecekan': ins.tanggal,
        'Merk': brand,
        'Model': model,
        'Tahun Pembuatan': bus?.tahun || '',
        'Plat Nomor': bus?.nomorPolisi || '',
        'Nama PO': bus?.namaPO || '',
        'Nama Sopir': driver?.nama || '',
        'Score Kelayakan (%)': ins.hasil.skorPersen,
        'Status': getStatusLabel(ins.hasil.statusFinal),
        'Keterangan': ins.catatan || ins.hasil.sanksi.replace(/_/g, ' ')
      };

      allInspectionItems.forEach(item => {
        const comp = getComponentStatus(ins, item);
        rowObj[`[${item.id}] ${item.label}`] = comp.label;
      });

      return rowObj;
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Rekap Inspeksi");
    XLSX.writeFile(workbook, `REKAP_INSPEKSI_${startDate}_TO_${endDate}.xlsx`);
  };

  return (
    <div className="space-y-6 select-none animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-black tracking-tight text-slate-800 bg-gradient-to-r from-slate-800 to-slate-900 bg-clip-text">
            Laporan Berkala Ramp Check
          </h1>
          <p className="text-slate-800 text-sm mt-1 font-bold">
            Rekapitulasi lengkap hasil inspeksi kelaikan jalan armada bus.
          </p>
        </div>
        
        <div className="flex gap-3 self-start sm:self-auto">
          <button 
            onClick={handleExportCSV}
            className="h-11 px-4 bg-white border border-slate-200 hover:border-slate-300 text-slate-600 font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-slate-50 active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-sm btn-press"
          >
            <span className="material-symbols-outlined text-[18px] text-slate-600">table_view</span>
            <span>Ekspor CSV</span>
          </button>
          <button 
            onClick={handleExportExcel}
            className="h-11 px-5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/15 hover:shadow-lg btn-press"
          >
            <span className="material-symbols-outlined text-[18px]">grid_on</span>
            <span>Ekspor Excel</span>
          </button>
        </div>
      </div>

      {/* Filter panel */}
      <div className="p-5 bg-white/50 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
          <span className="material-symbols-outlined text-[16px] text-primary">filter_alt</span>
          Penyaringan Data Laporan
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Tanggal Mulai */}
          <div>
            <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-widest mb-1.5">Tanggal Mulai</label>
            <div className="relative">
              <span className="material-symbols-outlined text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-[16px]">
                calendar_today
              </span>
              <input 
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-10 pl-9 pr-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 font-bold outline-none transition-all focus:border-primary"
              />
            </div>
          </div>

          {/* Tanggal Akhir */}
          <div>
            <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-widest mb-1.5">Tanggal Akhir</label>
            <div className="relative">
              <span className="material-symbols-outlined text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-[16px]">
                calendar_today
              </span>
              <input 
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-10 pl-9 pr-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 font-bold outline-none transition-all focus:border-primary"
              />
            </div>
          </div>

          {/* Nama PO */}
          <div>
            <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-widest mb-1.5">Nama PO</label>
            <CustomSelect
              value={selectedPO}
              onChange={(e) => setSelectedPO(e.target.value)}
              options={uniquePOs.map(po => ({ value: po, label: po }))}
              placeholder="Pilih PO"
              heightClass="h-10"
            />
          </div>

          {/* Merk */}
          <div>
            <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-widest mb-1.5">Merk</label>
            <CustomSelect
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              options={uniqueBrands.map(b => ({ value: b, label: b }))}
              placeholder="Pilih Merk"
              heightClass="h-10"
            />
          </div>

          {/* Model */}
          <div>
            <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-widest mb-1.5">Model</label>
            <CustomSelect
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              options={uniqueModels.map(m => ({ value: m, label: m }))}
              placeholder="Pilih Model"
              heightClass="h-10"
            />
          </div>

          {/* Tahun Pembuatan */}
          <div>
            <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-widest mb-1.5">Tahun Pembuatan</label>
            <CustomSelect
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              options={uniqueYears.map(y => ({ value: y, label: y }))}
              placeholder="Pilih Tahun"
              heightClass="h-10"
            />
          </div>

          {/* Sopir */}
          <div>
            <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-widest mb-1.5">Sopir</label>
            <CustomSelect
              value={selectedDriver}
              onChange={(e) => setSelectedDriver(e.target.value)}
              options={uniqueDrivers.map(d => ({ value: d, label: d }))}
              placeholder="Pilih Sopir"
              heightClass="h-10"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-widest mb-1.5">Status</label>
            <CustomSelect
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              options={[
                { value: 'Semua', label: 'Semua Status' },
                { value: 'LAYAK', label: 'LAYAK JALAN' },
                { value: 'PERINGATAN', label: 'PERINGATAN' },
                { value: 'TIDAK_LAYAK', label: 'TIDAK LAYAK' }
              ]}
              placeholder="Pilih Status"
              heightClass="h-10"
            />
          </div>
        </div>
      </div>

      {/* Report Table */}
      <div className="card-premium overflow-hidden bg-white shadow-sm border border-slate-100">
        <div className="px-6 py-4.5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <div>
            <h3 className="font-display text-sm font-extrabold text-slate-800">Daftar Rekapitulasi Laporan Lengkap</h3>
            <p className="text-[11px] text-slate-600 font-bold mt-0.5">Seluruh parameter pengecekan administrasi & teknis armada</p>
          </div>
          <span className="text-[10px] bg-slate-100 text-slate-600 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
            {filteredData.length} Laporan
          </span>
        </div>
        
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100/80 text-slate-800 border-b border-slate-200 divide-x divide-slate-200">
                <th className="px-4 py-4.5 font-extrabold uppercase tracking-widest text-[9px] min-w-[100px]">Tanggal</th>
                <th className="px-4 py-4.5 font-extrabold uppercase tracking-widest text-[9px] min-w-[120px]">Nama PO</th>
                <th className="px-4 py-4.5 font-extrabold uppercase tracking-widest text-[9px] min-w-[120px]">Nama Sopir</th>
                <th className="px-4 py-4.5 font-extrabold uppercase tracking-widest text-[9px] min-w-[120px]">Plat Nomor</th>
                <th className="px-4 py-4.5 font-extrabold uppercase tracking-widest text-[9px] min-w-[100px]">Merk</th>
                <th className="px-4 py-4.5 font-extrabold uppercase tracking-widest text-[9px] min-w-[100px]">Model</th>
                <th className="px-4 py-4.5 font-extrabold uppercase tracking-widest text-[9px] text-center min-w-[80px]">Tahun</th>
                
                {/* Dynamically render all 31 check columns */}
                {allInspectionItems.map(item => (
                  <th key={item.id} className="px-3 py-4.5 font-extrabold uppercase tracking-widest text-[9px] text-center min-w-[125px]" title={`${item.id}: ${item.label}`}>
                    <span className="block text-[8px] text-slate-500 font-mono leading-none">{item.id}</span>
                    <span className="block mt-1 font-bold leading-tight truncate">{item.label}</span>
                  </th>
                ))}
                
                <th className="px-4 py-4.5 font-extrabold uppercase tracking-widest text-[9px] text-center min-w-[90px]">Skor</th>
                <th className="px-4 py-4.5 font-extrabold uppercase tracking-widest text-[9px] min-w-[100px]">Status</th>
                <th className="px-4 py-4.5 font-extrabold uppercase tracking-widest text-[9px] min-w-[180px]">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800 font-semibold">
              {filteredData.map((ins) => {
                const bus = kendaraanList.find(k => k.id === ins.kendaraanId);
                const driver = supirList.find(s => s.id === ins.supirId);
                const { brand, model } = getBrandAndModel(bus?.merk);
                
                return (
                  <tr key={ins.id} className="hover:bg-slate-50/60 transition-colors divide-x divide-slate-200/50">
                    <td className="px-4 py-3.5 text-[11px] font-extrabold text-slate-800 whitespace-nowrap">{ins.tanggal}</td>
                    <td className="px-4 py-3.5 text-[11px] font-extrabold text-slate-700 whitespace-nowrap">{bus?.namaPO || '-'}</td>
                    <td className="px-4 py-3.5 text-[11px] text-slate-900 font-extrabold whitespace-nowrap">{driver?.nama || '-'}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="inline-block bg-slate-900 text-slate-50 px-2 py-0.5 rounded font-mono text-[10px] font-bold tracking-wider uppercase border border-slate-800 shadow-sm">
                        {bus?.nomorPolisi || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[11px] text-slate-700 whitespace-nowrap">{brand}</td>
                    <td className="px-4 py-3.5 text-[11px] text-slate-700 whitespace-nowrap">{model}</td>
                    <td className="px-4 py-3.5 text-[11px] text-center text-slate-700 whitespace-nowrap">{bus?.tahun || '-'}</td>
                    
                    {/* Render status for all 31 check items */}
                    {allInspectionItems.map(item => {
                      const comp = getComponentStatus(ins, item);
                      return (
                        <td key={item.id} className="px-3 py-3.5 text-center whitespace-nowrap">
                          <span className={`text-[10px] ${comp.class}`}>{comp.label}</span>
                        </td>
                      );
                    })}

                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      <span className={`inline-block font-mono font-extrabold text-[12px] ${
                        ins.hasil.skorPersen >= 80 
                          ? 'text-emerald-700' 
                          : ins.hasil.skorPersen >= 60 
                            ? 'text-amber-700' 
                            : 'text-rose-700'
                      }`}>
                        {ins.hasil.skorPersen}%
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <Badge 
                        status={getStatusColor(ins.hasil.statusFinal)} 
                        text={getStatusLabel(ins.hasil.statusFinal)} 
                        showIcon={false}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-[11px] text-slate-700 font-medium min-w-[180px] truncate max-w-xs" title={ins.catatan || ins.hasil.sanksi}>
                      {ins.catatan || ins.hasil.sanksi.replace(/_/g, ' ')}
                    </td>
                  </tr>
                );
              })}

              {filteredData.length === 0 && (
                <tr>
                  <td colSpan={10 + allInspectionItems.length} className="px-6 py-16 text-center text-slate-600 font-semibold">
                    <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-3 border border-slate-100">
                      <span className="material-symbols-outlined text-[24px] text-slate-400">warning</span>
                    </div>
                    <h5 className="text-slate-700 font-bold text-sm">Tidak ada data ditemukan</h5>
                    <p className="text-slate-600 text-xs mt-1 font-medium">Tidak ada rekaman inspeksi dalam rentang filter yang dipilih.</p>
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

export default LaporanBerkala;
