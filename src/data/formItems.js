export const formItems = {
  seksiI: [
    { id: 'ADM-001', label: 'Kartu Uji / STUK', type: 'radio_status' },
    { id: 'ADM-002', label: 'KP. Reguler', type: 'radio_status' },
    { id: 'ADM-003', label: 'KP. Cadangan', type: 'radio_status' },
    { id: 'ADM-004', label: 'SIM Pengemudi', type: 'radio_sim' }
  ],
  seksiII: {
    A: {
      title: 'Sistem Penerangan',
      items: [
        { id: 'TU-A-001a', label: 'Lampu Utama Dekat', type: 'toggle_lr', okLabel: 'Semua Menyala', failLabel: 'Tidak Menyala' },
        { id: 'TU-A-001b', label: 'Lampu Utama Jauh', type: 'toggle_lr', okLabel: 'Semua Menyala', failLabel: 'Tidak Menyala' },
        { id: 'TU-A-002a', label: 'Lampu Penunjuk Arah (Sein) Depan', type: 'toggle_lr', okLabel: 'Semua Menyala', failLabel: 'Tidak Menyala' },
        { id: 'TU-A-002b', label: 'Lampu Penunjuk Arah (Sein) Belakang', type: 'toggle_lr', okLabel: 'Semua Menyala', failLabel: 'Tidak Menyala' },
        { id: 'TU-A-003', label: 'Lampu Rem', type: 'toggle_lr', okLabel: 'Semua Menyala', failLabel: 'Tidak Menyala' },
        { id: 'TU-A-004', label: 'Lampu Mundur', type: 'toggle_lr', okLabel: 'Semua Menyala', failLabel: 'Tidak Menyala' }
      ]
    },
    B: {
      title: 'Sistem Pengereman',
      items: [
        { id: 'TU-B-005', label: 'Kondisi Rem Utama', type: 'toggle_basic', okLabel: 'Berfungsi', failLabel: 'Tidak Berfungsi' },
        { id: 'TU-B-006', label: 'Kondisi Rem Parkir', type: 'toggle_basic', okLabel: 'Berfungsi', failLabel: 'Tidak Berfungsi' }
      ]
    },
    C: {
      title: 'Badan Kendaraan',
      items: [
        { id: 'TU-C-007', label: 'Kondisi Kaca Depan', type: 'toggle_basic', okLabel: 'Baik', failLabel: 'Buruk' }
      ]
    },
    D: {
      title: 'Ban',
      items: [
        { id: 'TU-D-008a', label: 'Kondisi Ban Depan', type: 'toggle_lr', okLabel: 'Semua Laik', failLabel: 'Tidak Laik' },
        { id: 'TU-D-008b', label: 'Kondisi Ban Belakang', type: 'toggle_lr', okLabel: 'Semua Laik', failLabel: 'Tidak Laik' }
      ]
    },
    E: {
      title: 'Perlengkapan',
      items: [
        { id: 'TU-E-009', label: 'Sabuk Keselamatan Pengemudi', type: 'toggle_basic', okLabel: 'Ada dan Berfungsi', failLabel: 'Tidak Berfungsi/Tidak Ada' }
      ]
    }
  },
  seksiIII: {
    A: {
      title: 'Pengukur Kecepatan',
      items: [
        { id: 'TP-A-010', label: 'Pengukur Kecepatan', type: 'toggle_basic', okLabel: 'Ada dan Berfungsi', failLabel: 'Tidak Berfungsi/Tidak Ada' }
      ]
    },
    B: {
      title: 'Sistem Penerangan',
      items: [
        { id: 'TP-B-011a', label: 'Lampu Posisi Depan', type: 'toggle_lr', okLabel: 'Semua Menyala', failLabel: 'Tidak Menyala' },
        { id: 'TP-B-011b', label: 'Lampu Posisi Belakang', type: 'toggle_lr', okLabel: 'Semua Menyala', failLabel: 'Tidak Menyala' }
      ]
    },
    C: {
      title: 'Badan Kendaraan',
      items: [
        { id: 'TP-C-012', label: 'Kaca Spion', type: 'toggle_basic', okLabel: 'Ada & Sesuai', failLabel: 'Tidak Ada/Tidak Sesuai' },
        { id: 'TP-C-013', label: 'Penghapus Kaca (Wiper)', type: 'toggle_basic', okLabel: 'Berfungsi', failLabel: 'Tidak Berfungsi' },
        { id: 'TP-C-014', label: 'Klakson', type: 'toggle_basic', okLabel: 'Berfungsi', failLabel: 'Tidak Berfungsi' }
      ]
    },
    D: {
      title: 'Kapasitas Tempat Duduk',
      items: [
        { id: 'TP-D-015', label: 'Jumlah Tempat Duduk Penumpang', type: 'toggle_basic', okLabel: 'Sesuai', failLabel: 'Tidak Sesuai' }
      ]
    },
    E: {
      title: 'Perlengkapan Kendaraan',
      items: [
        { id: 'TP-E-016', label: 'Ban Cadangan', type: 'toggle_basic', okLabel: 'Ada dan Laik', failLabel: 'Tidak Ada/Tidak Laik' },
        { id: 'TP-E-017', label: 'Segitiga Pengaman', type: 'toggle_basic', okLabel: 'Ada', failLabel: 'Tidak Ada' },
        { id: 'TP-E-018', label: 'Dongkrak', type: 'toggle_basic', okLabel: 'Ada', failLabel: 'Tidak Ada' },
        { id: 'TP-E-019', label: 'Pembuka Roda', type: 'toggle_basic', okLabel: 'Ada', failLabel: 'Tidak Ada' },
        { id: 'TP-E-020', label: 'Lampu Senter', type: 'toggle_basic', okLabel: 'Ada dan Berfungsi', failLabel: 'Tidak Ada/Tidak Berfungsi' }
      ]
    },
    F: {
      title: 'Tanggap Darurat',
      items: [
        { id: 'TP-F-021', label: 'Pintu Darurat', type: 'toggle_basic', okLabel: 'Ada dan Berfungsi', failLabel: 'Tidak Ada/Tidak Berfungsi' },
        { id: 'TP-F-022', label: 'Jendela Darurat', type: 'toggle_basic', okLabel: 'Ada', failLabel: 'Tidak Ada' },
        { id: 'TP-F-023', label: 'Alat Pemukul/Pemecah Kaca', type: 'toggle_basic', okLabel: 'Ada', failLabel: 'Tidak Ada' }
      ]
    }
  }
};
