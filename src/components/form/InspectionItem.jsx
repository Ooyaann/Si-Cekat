import { useState } from 'react';
import { compressImage } from '../../utils/imageCompressor';

export const InspectionItem = ({ item, value, onChange }) => {
  // Types: radio_status, radio_sim, toggle_basic, toggle_lr
  const { id, label, type, okLabel = 'Sesuai', failLabel = 'Tidak Sesuai' } = item;
  const [isCompressing, setIsCompressing] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const isAdministrasi = id.startsWith('ADM-');
  const isTeknis = id.startsWith('TU-') || id.startsWith('TP-');
  const showPhotoUpload = false; // Menonaktifkan fitur unggah foto untuk semua item pemeriksaan

  const isOkState = value?.kondisi && ['ada_berlaku', 'ok', 'ada', 'baik', 'berfungsi'].includes(value.kondisi);
  const isFilled = !!value?.kondisi;
  const isDefective = isFilled && !isOkState;

  const handleChange = (newKondisi, newDetail = null) => {
    // Pertahankan foto di semua kondisi (tidak auto-hapus)
    const newFoto = value?.foto;
    onChange(id, { kondisi: newKondisi, detail: newDetail || value?.detail, foto: newFoto });
  };

  const handleDetailChange = (side, isOk) => {
    const currentDetail = value?.detail || { kanan: true, kiri: true };
    const newDetail = { ...currentDetail, [side]: isOk };
    
    // If both are true, overall kondisi is 'ok', else 'gagal'
    const newKondisi = (newDetail.kanan && newDetail.kiri) ? 'ok' : 'gagal';
    const newFoto = value?.foto;
    
    onChange(id, { kondisi: newKondisi, detail: newDetail, foto: newFoto });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsCompressing(true);
    setUploadError('');
    try {
      const compressedBase64 = await compressImage(file);
      onChange(id, { ...value, foto: compressedBase64 });
    } catch (err) {
      console.error('Error compressing photo:', err);
      setUploadError('Gagal mengompres dan mengunggah gambar.');
    } finally {
      setIsCompressing(false);
    }
  };

  const removePhoto = () => {
    onChange(id, { ...value, foto: null });
    setUploadError('');
  };

  const getPhotoLabel = () => {
    const isMandatory = isDefective;
    const context = isMandatory ? 'Bukti Kerusakan' : 'Dokumentasi';
    const mandatory = isMandatory ? '(Wajib)' : '(Opsional)';

    if (type === 'toggle_lr' && value?.detail) {
      const { kanan, kiri } = value.detail;
      if (!kanan && !kiri) {
        return `Foto ${context} ${label} (Sisi Kanan & Kiri) ${mandatory}`;
      } else if (!kanan) {
        return `Foto ${context} ${label} (Sisi Kanan) ${mandatory}`;
      } else if (!kiri) {
        return `Foto ${context} ${label} (Sisi Kiri) ${mandatory}`;
      } else {
        return `Foto ${context} ${label} (Sisi Kanan & Kiri) ${mandatory}`;
      }
    }
    return `Foto ${context} ${label} ${mandatory}`;
  };

  const renderPhotoUpload = () => {
    if (!showPhotoUpload) return null;
    if (!isFilled) return null;

    const isMandatory = isDefective;
    
    // Gradient backgrounds and border classes for nice styling
    const containerClass = isMandatory
      ? 'bg-gradient-to-br from-red-50/90 via-rose-50/50 to-orange-50/30 border-red-200/80 text-red-700'
      : 'bg-gradient-to-br from-primary/5 via-primary-container/5 to-slate-50/30 border-primary/20 text-primary-700';

    const iconColor = isMandatory ? 'text-red-600' : 'text-primary';
    
    const labelClass = isMandatory
      ? 'bg-red-50 border-red-300 text-red-600 hover:bg-red-100/70 hover:border-red-400'
      : 'bg-primary/10 border-primary/25 text-primary hover:bg-primary/20 hover:border-primary/30';

    const loaderColor = isMandatory ? 'border-red-600' : 'border-primary';

    return (
      <div className={`mt-4 p-4 border border-dashed rounded-xl animate-in fade-in slide-in-from-top-2 duration-300 ${containerClass}`}>
        <span className="text-xs font-bold mb-2.5 flex items-center gap-1.5">
          <span className={`material-symbols-outlined text-[16px] ${iconColor}`}>photo_camera</span>
          {getPhotoLabel()}
        </span>
        
        {value?.foto ? (
          <div className={`relative w-full max-w-[240px] aspect-video sm:aspect-square rounded-xl border overflow-hidden bg-neutral-100 group shadow-sm ${isMandatory ? 'border-red-200' : 'border-primary/25'}`}>
            <img src={value.foto} alt={`Bukti ${label}`} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <button 
                type="button"
                onClick={removePhoto}
                className="bg-white text-status-danger p-2.5 rounded-full shadow-md hover:scale-110 active:scale-95 transition-transform flex items-center justify-center btn-press"
                title="Hapus foto"
              >
                <span className="material-symbols-outlined text-[20px]">delete</span>
              </button>
            </div>
          </div>
        ) : (
          <div>
            <label className={`flex items-center justify-center gap-2 h-12 rounded-xl border border-dashed transition-all cursor-pointer active:scale-[0.98] ${labelClass} ${isCompressing ? 'opacity-70 pointer-events-none' : ''}`}>
              <input 
                type="file" 
                accept="image/*" 
                onChange={handlePhotoUpload} 
                className="hidden" 
                disabled={isCompressing}
              />
              {isCompressing ? (
                <>
                  <div className={`w-4 h-4 border-2 border-t-transparent rounded-full animate-spin ${loaderColor}`} />
                  <span className="text-xs font-semibold">Mengompres & Mengunggah...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[20px]">add_a_photo</span>
                  <span className="text-xs font-semibold">Ambil / Unggah Foto Bukti</span>
                </>
              )}
            </label>
            <p className="text-[10px] text-slate-700 mt-1.5 font-bold leading-relaxed">
              {isMandatory
                ? '*Harap sertakan foto bagian yang bermasalah. Gambar akan otomatis dioptimalkan agar ringan dan hemat kuota.'
                : '*Opsional: Anda dapat mengunggah foto sebagai dokumentasi pendukung kondisi baik.'}
            </p>
          </div>
        )}

        {uploadError && (
          <p className="text-[10px] text-status-danger font-semibold mt-1">{uploadError}</p>
        )}
      </div>
    );
  };

  const renderRadioStatus = () => (
    <div className="flex flex-col gap-3 sm:flex-row sm:gap-3 mt-4">
      <label className={`flex-grow flex-1 py-4 flex items-center justify-center px-4 border rounded-xl cursor-pointer transition-all duration-300 btn-press active:scale-[0.98] ${value?.kondisi === 'ada_berlaku' ? 'bg-gradient-to-r from-emerald-500 to-green-600 border-emerald-500 text-white font-bold shadow-md shadow-emerald-500/15 scale-[1.01]' : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50/50 hover:border-slate-300 hover:shadow-sm'}`}>
        <input type="radio" name={id} value="ada_berlaku" checked={value?.kondisi === 'ada_berlaku'} onChange={() => handleChange('ada_berlaku')} className="hidden" />
        <span className="material-symbols-outlined text-[18px] mr-2.5" style={{ fontVariationSettings: value?.kondisi === 'ada_berlaku' ? "'FILL' 1" : "'FILL' 0" }}>
          check_circle
        </span>
        <span className="text-xs sm:text-sm font-semibold">Ada, Berlaku</span>
      </label>
      <label className={`flex-grow flex-1 py-4 flex items-center justify-center px-4 border rounded-xl cursor-pointer transition-all duration-300 btn-press active:scale-[0.98] ${value?.kondisi === 'tidak_berlaku' ? 'bg-gradient-to-r from-amber-500 to-orange-600 border-amber-500 text-white font-bold shadow-md shadow-amber-500/15 scale-[1.01]' : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50/50 hover:border-slate-300 hover:shadow-sm'}`}>
        <input type="radio" name={id} value="tidak_berlaku" checked={value?.kondisi === 'tidak_berlaku'} onChange={() => handleChange('tidak_berlaku')} className="hidden" />
        <span className="material-symbols-outlined text-[18px] mr-2.5" style={{ fontVariationSettings: value?.kondisi === 'tidak_berlaku' ? "'FILL' 1" : "'FILL' 0" }}>
          cancel
        </span>
        <span className="text-xs sm:text-sm font-semibold">Tidak Berlaku</span>
      </label>
      <label className={`flex-grow flex-1 py-4 flex items-center justify-center px-4 border rounded-xl cursor-pointer transition-all duration-300 btn-press active:scale-[0.98] ${value?.kondisi === 'tidak_ada' ? 'bg-gradient-to-r from-rose-500 to-red-600 border-rose-500 text-white font-bold shadow-md shadow-rose-500/15 scale-[1.01]' : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50/50 hover:border-slate-300 hover:shadow-sm'}`}>
        <input type="radio" name={id} value="tidak_ada" checked={value?.kondisi === 'tidak_ada'} onChange={() => handleChange('tidak_ada')} className="hidden" />
        <span className="material-symbols-outlined text-[18px] mr-2.5" style={{ fontVariationSettings: value?.kondisi === 'tidak_ada' ? "'FILL' 1" : "'FILL' 0" }}>
          warning
        </span>
        <span className="text-xs sm:text-sm font-semibold">Tidak Ada</span>
      </label>
    </div>
  );

  const renderToggleBasic = () => {
    const isOkActive = value?.kondisi === 'ok' || value?.kondisi === 'ada' || value?.kondisi === 'baik' || value?.kondisi === 'berfungsi';
    const isFailActive = value?.kondisi === 'gagal' || value?.kondisi === 'tidak_ada' || value?.kondisi === 'buruk' || value?.kondisi === 'kurang_baik' || value?.kondisi === 'tidak_berfungsi';
    
    return (
      <div className="flex flex-col gap-3 sm:flex-row sm:gap-3 mt-4">
        <button 
          type="button"
          onClick={() => handleChange('ok')}
          className={`flex-grow flex-1 py-4 flex justify-center items-center px-4 rounded-xl border font-semibold text-xs sm:text-sm transition-all duration-300 btn-press active:scale-[0.98]
            ${isOkActive 
              ? 'bg-gradient-to-r from-emerald-500 to-green-600 border-emerald-500 text-white font-bold shadow-md shadow-emerald-500/15 scale-[1.01]' 
              : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50/50 hover:border-slate-300 hover:shadow-sm'}`}
        >
          <span className="material-symbols-outlined text-[18px] mr-2" style={{ fontVariationSettings: isOkActive ? "'FILL' 1" : "'FILL' 0" }}>
            check_circle
          </span>
          {okLabel}
        </button>
        <button 
          type="button"
          onClick={() => handleChange('gagal')}
          className={`flex-grow flex-1 py-4 flex justify-center items-center px-4 rounded-xl border font-semibold text-xs sm:text-sm transition-all duration-300 btn-press active:scale-[0.98]
            ${isFailActive 
              ? 'bg-gradient-to-r from-rose-500 to-red-600 border-rose-500 text-white font-bold shadow-md shadow-rose-500/15 scale-[1.01]' 
              : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50/50 hover:border-slate-300 hover:shadow-sm'}`}
        >
          <span className="material-symbols-outlined text-[18px] mr-2" style={{ fontVariationSettings: isFailActive ? "'FILL' 1" : "'FILL' 0" }}>
            cancel
          </span>
          {failLabel}
        </button>
      </div>
    );
  };

  const renderToggleLR = () => {
    const isOk = value?.kondisi === 'ok';
    const hasValue = !!value?.kondisi;
    const detail = value?.detail || { kanan: true, kiri: true };
    const sideOkLabel = okLabel.replace(/^Semua\s+/, '');
    const sideFailLabel = failLabel.replace(/^Tidak\s+/, 'Tidak ');

    return (
      <div className="mt-4 space-y-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-3">
          <button 
            type="button"
            onClick={() => { handleChange('ok', { kanan: true, kiri: true }); }}
            className={`flex-grow flex-1 py-4 flex justify-center items-center px-4 rounded-xl border font-semibold text-xs sm:text-sm transition-all duration-300 btn-press active:scale-[0.98]
              ${isOk 
                ? 'bg-gradient-to-r from-emerald-500 to-green-600 border-emerald-500 text-white font-bold shadow-md shadow-emerald-500/15 scale-[1.01]' 
                : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50/50 hover:border-slate-300 hover:shadow-sm'}`}
          >
            <span className="material-symbols-outlined text-[18px] mr-2" style={{ fontVariationSettings: isOk ? "'FILL' 1" : "'FILL' 0" }}>
              check_circle
            </span>
            {okLabel || 'Sesuai'}
          </button>
          <button 
            type="button"
            onClick={() => { handleChange('gagal', { kanan: false, kiri: false }); }}
            className={`flex-grow flex-1 py-4 flex justify-center items-center px-4 rounded-xl border font-semibold text-xs sm:text-sm transition-all duration-300 btn-press active:scale-[0.98]
              ${(!isOk && hasValue) 
                ? 'bg-gradient-to-r from-rose-500 to-red-600 border-rose-500 text-white font-bold shadow-md shadow-rose-500/15 scale-[1.01]' 
                : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50/50 hover:border-slate-300 hover:shadow-sm'}`}
          >
            <span className="material-symbols-outlined text-[18px] mr-2" style={{ fontVariationSettings: (!isOk && hasValue) ? "'FILL' 1" : "'FILL' 0" }}>
              cancel
            </span>
            {failLabel || 'Ada Bermasalah'}
          </button>
        </div>

        {/* Detil Kanan / Kiri muncul jika ada yang rusak */}
        {!isOk && hasValue && (
          <div className="flex flex-col gap-3.5 p-4 bg-slate-50/80 border border-slate-300/55 rounded-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex-grow flex-1">
              <span className="text-[10px] text-slate-700 font-extrabold mb-1.5 block uppercase tracking-wider">Sisi Kanan</span>
              <div className="flex h-11 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                <button 
                  type="button"
                  onClick={() => handleDetailChange('kanan', true)}
                  className={`flex-grow flex-1 flex items-center justify-center text-xs font-bold transition-all duration-205 active:scale-[0.95] ${detail.kanan ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white font-extrabold shadow-sm shadow-emerald-500/10' : 'text-slate-800 hover:bg-slate-50'}`}
                >{sideOkLabel}</button>
                <div className="w-px bg-slate-200"></div>
                <button 
                  type="button"
                  onClick={() => handleDetailChange('kanan', false)}
                  className={`flex-grow flex-1 flex items-center justify-center text-xs font-bold transition-all duration-205 active:scale-[0.95] ${!detail.kanan ? 'bg-gradient-to-r from-rose-500 to-red-600 text-white font-extrabold shadow-sm shadow-rose-500/10' : 'text-slate-800 hover:bg-slate-50'}`}
                >{sideFailLabel}</button>
              </div>
            </div>
            <div className="flex-grow flex-1">
              <span className="text-[10px] text-slate-700 font-extrabold mb-1.5 block uppercase tracking-wider">Sisi Kiri</span>
              <div className="flex h-11 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                <button 
                  type="button"
                  onClick={() => handleDetailChange('kiri', true)}
                  className={`flex-grow flex-1 flex items-center justify-center text-xs font-bold transition-all duration-205 active:scale-[0.95] ${detail.kiri ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white font-extrabold shadow-sm shadow-emerald-500/10' : 'text-slate-800 hover:bg-slate-50'}`}
                >{sideOkLabel}</button>
                <div className="w-px bg-slate-200"></div>
                <button 
                  type="button"
                  onClick={() => handleDetailChange('kiri', false)}
                  className={`flex-grow flex-1 flex items-center justify-center text-xs font-bold transition-all duration-205 active:scale-[0.95] ${!detail.kiri ? 'bg-gradient-to-r from-rose-500 to-red-600 text-white font-extrabold shadow-sm shadow-rose-500/10' : 'text-slate-800 hover:bg-slate-50'}`}
                >{sideFailLabel}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderRadioSIM = () => {
    const simCategories = ['A Umum', 'B1 Umum', 'B2 Umum'];

    return (
      <div className="mt-4 space-y-3">
        <span className="text-[10px] text-slate-800 font-extrabold block uppercase tracking-widest">Golongan SIM (Pilih Salah Satu):</span>
        <div className="grid grid-cols-3 gap-2">
          {simCategories.map((cat) => {
            const isActive = value?.kondisi === 'ada_berlaku' && value?.detail === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleChange('ada_berlaku', cat)}
                className={`py-3 px-2 flex flex-col items-center justify-center border rounded-xl font-semibold text-xs transition-all duration-300 active:scale-[0.98]
                  ${isActive
                    ? 'bg-gradient-to-r from-emerald-500 to-green-600 border-emerald-500 text-white shadow-md shadow-emerald-500/15 font-bold scale-[1.01]'
                    : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50/50 hover:border-slate-300 hover:shadow-sm'}`}
              >
                <span className="material-symbols-outlined text-[18px] mb-1" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>
                  badge
                </span>
                {cat}
              </button>
            );
          })}
        </div>
        
        <div className="flex gap-2 mt-2">
          <button
            type="button"
            onClick={() => handleChange('tidak_berlaku', null)}
            className={`flex-1 py-3 px-3 flex items-center justify-center border rounded-xl font-semibold text-xs transition-all duration-300 active:scale-[0.98]
              ${value?.kondisi === 'tidak_berlaku'
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 border-amber-500 text-white shadow-md shadow-amber-500/15 font-bold scale-[1.01]'
                : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50/50 hover:border-slate-300 hover:shadow-sm'}`}
          >
            <span className="material-symbols-outlined text-[18px] mr-1.5" style={{ fontVariationSettings: value?.kondisi === 'tidak_berlaku' ? "'FILL' 1" : "'FILL' 0" }}>
              cancel
            </span>
            SIM Tidak Sesuai
          </button>
          <button
            type="button"
            onClick={() => handleChange('tidak_ada', null)}
            className={`flex-1 py-3 px-3 flex items-center justify-center border rounded-xl font-semibold text-xs transition-all duration-300 active:scale-[0.98]
              ${value?.kondisi === 'tidak_ada'
                ? 'bg-gradient-to-r from-rose-500 to-red-600 border-rose-500 text-white shadow-md shadow-rose-500/15 font-bold scale-[1.01]'
                : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50/50 hover:border-slate-300 hover:shadow-sm'}`}
          >
            <span className="material-symbols-outlined text-[18px] mr-1.5" style={{ fontVariationSettings: value?.kondisi === 'tidak_ada' ? "'FILL' 1" : "'FILL' 0" }}>
              warning
            </span>
            Tidak Ada SIM
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="py-6 px-5 sm:p-6 bg-slate-50/30 border border-slate-100 rounded-2xl transition-all duration-200 shadow-sm hover:bg-white hover:border-slate-200 hover:shadow-md animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100/80 mb-4">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] bg-neutral-100 text-slate-700 px-2 py-0.5 rounded font-extrabold uppercase tracking-wide border border-neutral-200 shrink-0">
            {id}
          </span>
          <label className="text-sm sm:text-[15px] font-semibold text-slate-800 leading-snug">{label}</label>
        </div>
        {isDefective ? (
          <span className="text-[10px] font-bold text-status-danger bg-red-50 px-2 py-0.5 rounded-full border border-red-200 flex items-center gap-1 animate-pulse shrink-0 w-fit">
            <span className="w-1.5 h-1.5 bg-status-danger rounded-full"></span>
            Bermasalah
          </span>
        ) : isOkState ? (
          <span className="text-[10px] font-bold text-status-success bg-green-50 px-2.5 py-0.5 rounded-full border border-green-200 flex items-center gap-1 shrink-0 w-fit">
            <span className="w-1.5 h-1.5 bg-status-success rounded-full"></span>
            {type === 'radio_sim' && value.detail 
              ? `Ada, Berlaku (${value.detail})` 
              : (value.kondisi === 'ada_berlaku' ? 'Ada, Berlaku' : (okLabel || 'Sesuai'))}
          </span>
        ) : null}
      </div>
      
      {type === 'radio_status' && renderRadioStatus()}
      {type === 'radio_sim' && renderRadioSIM()}
      {type === 'toggle_basic' && renderToggleBasic()}
      {type === 'toggle_lr' && renderToggleLR()}

      {renderPhotoUpload()}
    </div>
  );
};
