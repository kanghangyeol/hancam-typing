import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async headers() {
    return [{
      // 그림은 한 시간 동안 다시 묻지 않고, 그 뒤에는 저장된 것을 먼저 보여주며 새것을 받습니다
      source: '/:dir(ui|sprites|photos)/:path*',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }],
    }, {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    }];
  },
};

export default nextConfig;
