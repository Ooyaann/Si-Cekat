-- Perlindungan brute force login: hitung kegagalan beruntun + kunci sementara
ALTER TABLE "users" ADD COLUMN "gagalLogin" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "users" ADD COLUMN "terkunciSampai" TIMESTAMP(3);
