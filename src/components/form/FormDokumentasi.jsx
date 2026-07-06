import { useInspeksi } from '../../context/InspeksiContext';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../common/Card';
import { SignatureCanvas } from './SignatureCanvas';
import { useState } from 'react';
import { compressImage } from '../../utils/imageCompressor';

export const FormDokumentasi = () => {
  const { formData, updateFormData } = useInspeksi();
  const { user } = useAuth();
  const [photoError, setPhotoError] = useState('');
  const [isCompressing, setIsCompressing] = useState(false);

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setPhotoError('');
    setIsCompressing(true);
    
    try {
      // Process each file to compressed Base64
      const promises = files.map(file => compressImage(file));
      const base64Images = await Promise.all(promises);
      const currentPhotos = formData.fotoUmum || [];
      const newPhotos = [...currentPhotos, ...base64Images];
      updateFormData('fotoUmum', newPhotos);
    } catch (err) {
      console.error("Error uploading photo:", err);
      setPhotoError('Gagal mengompres dan mengunggah foto. Silakan coba file lain.');
    } finally {
      setIsCompressing(false);
    }
  };

  const removePhoto = (indexToRemove) => {
    const currentPhotos = formData.fotoUmum || [];
    const newPhotos = currentPhotos.filter((_, idx) => idx !== indexToRemove);
    updateFormData('fotoUmum', newPhotos);
  };

  const photos = formData.fotoUmum || [];

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Section: Tanda Tangan */}
      <Card>
        <div className="mb-4 pb-2 border-b">
          <h2 className="text-lg font-semibold text-primary-900 flex items-center gap-2">
            <span className="material-symbols-outlined text-neutral-mid">draw</span>
            Tanda Tangan Pengemudi
          </h2>
          <p className="text-sm text-neutral-500 mt-1">Tanda tangan digital Anda sebagai pernyataan kebenaran pengisian form.</p>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-x-6 gap-y-2 bg-neutral-100 p-3 rounded-lg border border-neutral-200 font-mono text-xs text-neutral-dark">
            <div><span className="text-neutral-mid">Nama:</span> {user?.nama || 'Budi Santoso'}</div>
            <div><span className="text-neutral-mid">ID Supir:</span> {user?.id || 'DRV-8821'}</div>
          </div>

          <SignatureCanvas 
            initialData={formData.tandaTangan}
            onSave={(data) => updateFormData('tandaTangan', data)} 
          />
          {!formData.tandaTangan && (
            <p className="text-xs text-red-500 mt-1 font-medium">⚠️ Tanda tangan wajib diisi.</p>
          )}
        </div>
      </Card>

      {/* Section: Catatan Tambahan */}
      <Card>
        <div className="mb-4 pb-2 border-b flex items-center gap-2 text-primary-900">
          <span className="material-symbols-outlined">edit_note</span>
          <h2 className="text-lg font-semibold">Catatan Tambahan</h2>
        </div>
        <textarea
          className="w-full rounded-lg border border-neutral-300 bg-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 font-body text-sm p-3 min-h-[100px]"
          placeholder="Masukkan catatan atau temuan tambahan jika ada..."
          value={formData.catatan || ''}
          onChange={(e) => updateFormData('catatan', e.target.value)}
        />
      </Card>
    </div>
  );
};
