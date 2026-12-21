import type { NextConfig } from 'next';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** 저장소에 든 그림 전체의 지문. 그림이 바뀔 때만 달라집니다(lib/img.ts에서 씀) */
function imageVersion() {
  const dir = join(process.cwd(), 'assets-encoded'); const hash = createHash('md5');
  for (const f of (readdirSync(dir, { recursive: true }) as string[]).filter((n) => n.endsWith('.b64')).sort()) hash.update(f).update(readFileSync(join(dir, f)));
  return hash.digest('hex').slice(0, 8);
}

const nextConfig: NextConfig = {
  env: { IMG_V: imageVersion() },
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
