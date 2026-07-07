'use client';

/**
 * Data layer client: seluruh akses API lewat hooks TanStack Query di file ini.
 * Komponen tidak boleh memanggil fetch sendiri — supaya cache & invalidasi
 * konsisten di satu tempat.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, qs } from '@/lib/api/client';
import type {
  AkunAdminDto,
  AuditListDto,
  InspeksiDetailDto,
  InspeksiListDto,
  KendaraanDto,
  MeDto,
  NotifikasiDto,
  PelacakDokumenDto,
  PengaturanDto,
  PerbaikanDto,
  RekapRowDto,
  StatistikDto,
  SupirDto,
  HasilSubmitInspeksi,
} from '@/lib/types';

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: () => api.get<MeDto>('/api/auth/me'),
    staleTime: 5 * 60_000,
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: () => api.post('/api/auth/logout'),
  });
}

// ---------------------------------------------------------------------------
// Kendaraan
// ---------------------------------------------------------------------------

export function useKendaraanList(filter: { q?: string; status?: string; tahun?: string } = {}) {
  return useQuery({
    queryKey: ['kendaraan', filter],
    queryFn: () => api.get<KendaraanDto[]>(`/api/kendaraan${qs(filter)}`),
  });
}

export function useKendaraanDetail(id: string) {
  return useQuery({
    queryKey: ['kendaraan', id],
    queryFn: () =>
      api.get<KendaraanDto & { inspeksi: unknown[]; perbaikan: unknown[] }>(`/api/kendaraan/${id}`),
    enabled: !!id,
  });
}

export function useSimpanKendaraan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: unknown }) =>
      id ? api.patch<KendaraanDto>(`/api/kendaraan/${id}`, data) : api.post<KendaraanDto>('/api/kendaraan', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['kendaraan'] }),
  });
}

export function useHapusKendaraan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/kendaraan/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['kendaraan'] }),
  });
}

// ---------------------------------------------------------------------------
// Supir
// ---------------------------------------------------------------------------

export function useSupirList(filter: { q?: string; status?: string } = {}) {
  return useQuery({
    queryKey: ['supir', filter],
    queryFn: () => api.get<SupirDto[]>(`/api/supir${qs(filter)}`),
  });
}

export function useSimpanSupir() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: unknown }) =>
      id ? api.patch<SupirDto>(`/api/supir/${id}`, data) : api.post<SupirDto>('/api/supir', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['supir'] }),
  });
}

export function useHapusSupir() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/supir/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['supir'] }),
  });
}

// ---------------------------------------------------------------------------
// Inspeksi
// ---------------------------------------------------------------------------

export interface InspeksiFilter {
  page?: number;
  pageSize?: number;
  dari?: string;
  sampai?: string;
  status?: string;
  supirId?: string;
  kendaraanId?: string;
  q?: string;
  sort?: 'waktu' | 'skor';
  arah?: 'asc' | 'desc';
}

export function useInspeksiList(filter: InspeksiFilter = {}) {
  return useQuery({
    queryKey: ['inspeksi', filter],
    queryFn: () => api.get<InspeksiListDto>(`/api/inspeksi${qs({ ...filter })}`),
  });
}

export function useInspeksiDetail(id: string) {
  return useQuery({
    queryKey: ['inspeksi', id],
    queryFn: () => api.get<InspeksiDetailDto>(`/api/inspeksi/${id}`),
    enabled: !!id,
  });
}

export function useSubmitInspeksi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: unknown) => api.post<HasilSubmitInspeksi>('/api/inspeksi', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['inspeksi'] });
      qc.invalidateQueries({ queryKey: ['statistik'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Laporan & dokumen
// ---------------------------------------------------------------------------

export function useStatistik(hari: number) {
  return useQuery({
    queryKey: ['statistik', hari],
    queryFn: () => api.get<StatistikDto>(`/api/laporan/statistik?hari=${hari}`),
  });
}

export interface RekapFilter {
  dari?: string;
  sampai?: string;
  status?: string;
  namaPO?: string;
  merk?: string;
  tahun?: string;
  supirId?: string;
}

export function useRekap(filter: RekapFilter) {
  return useQuery({
    queryKey: ['rekap', filter],
    queryFn: () =>
      api.get<{ rows: RekapRowDto[]; terpotong: boolean }>(`/api/laporan/rekap${qs({ ...filter })}`),
  });
}

export function usePelacakDokumen() {
  return useQuery({
    queryKey: ['dokumen'],
    queryFn: () => api.get<PelacakDokumenDto>('/api/dokumen'),
  });
}

// ---------------------------------------------------------------------------
// Notifikasi (polling ringan agar admin melihat kejadian baru)
// ---------------------------------------------------------------------------

export function useNotifikasi(aktif = true) {
  return useQuery({
    queryKey: ['notifikasi'],
    queryFn: () => api.get<NotifikasiDto>('/api/notifikasi'),
    refetchInterval: 60_000,
    enabled: aktif,
  });
}

export function useAksiNotifikasi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { aksi: 'baca'; key: string } | { aksi: 'bacaSemua' } | { aksi: 'bersihkan' }) =>
      api.post('/api/notifikasi', input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifikasi'] }),
  });
}

// ---------------------------------------------------------------------------
// Perbaikan
// ---------------------------------------------------------------------------

export function usePerbaikanList(status?: string) {
  return useQuery({
    queryKey: ['perbaikan', status ?? 'semua'],
    queryFn: () => api.get<PerbaikanDto[]>(`/api/perbaikan${qs({ status })}`),
  });
}

export function useSimpanPerbaikan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: unknown }) =>
      id ? api.patch<PerbaikanDto>(`/api/perbaikan/${id}`, data) : api.post<PerbaikanDto>('/api/perbaikan', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['perbaikan'] }),
  });
}

export function useHapusPerbaikan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/perbaikan/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['perbaikan'] }),
  });
}

// ---------------------------------------------------------------------------
// Akun admin
// ---------------------------------------------------------------------------

export function useAkunAdminList() {
  return useQuery({
    queryKey: ['akun-admin'],
    queryFn: () => api.get<AkunAdminDto[]>('/api/akun'),
  });
}

export function useSimpanAkunAdmin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: unknown }) =>
      id ? api.patch<AkunAdminDto>(`/api/akun/${id}`, data) : api.post<AkunAdminDto>('/api/akun', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['akun-admin'] }),
  });
}

export function useHapusAkunAdmin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/akun/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['akun-admin'] }),
  });
}

// ---------------------------------------------------------------------------
// Audit log
// ---------------------------------------------------------------------------

export interface AuditFilter {
  page?: number;
  entitas?: string;
  aksi?: string;
  dari?: string;
  sampai?: string;
}

export function useAuditList(filter: AuditFilter = {}) {
  return useQuery({
    queryKey: ['audit', filter],
    queryFn: () => api.get<AuditListDto>(`/api/audit${qs({ ...filter })}`),
  });
}

// ---------------------------------------------------------------------------
// Pengaturan
// ---------------------------------------------------------------------------

export function usePengaturan() {
  return useQuery({
    queryKey: ['pengaturan'],
    queryFn: () => api.get<PengaturanDto>('/api/pengaturan'),
  });
}

export function useSimpanPengaturan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<PengaturanDto>) => api.put<PengaturanDto>('/api/pengaturan', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['pengaturan'] }),
  });
}
