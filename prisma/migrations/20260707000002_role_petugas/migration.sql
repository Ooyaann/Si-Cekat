-- Peran admin bertingkat: PETUGAS (operasional) di samping ADMIN (supervisor)
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'PETUGAS';
