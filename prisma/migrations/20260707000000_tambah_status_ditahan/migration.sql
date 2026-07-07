-- Siklus perbaikan terintegrasi: armada TIDAK_LAYAK otomatis berstatus DITAHAN
-- (IF NOT EXISTS agar aman di database yang telanjur mendapat nilai ini via db push)
ALTER TYPE "StatusAktif" ADD VALUE IF NOT EXISTS 'DITAHAN';
