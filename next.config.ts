import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Tanda tangan dikirim sebagai data URL base64 — naikkan batas body action/API
  experimental: {
    serverActions: {
      bodySizeLimit: '4mb',
    },
  },
};

export default nextConfig;
