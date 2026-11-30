import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const sakuraExport = process.env.SAKURA_STATIC_EXPORT === '1';
const pageExtensions = ['tsx', 'ts', 'jsx', 'js'];

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(sakuraExport
    ? { output: 'export', images: { unoptimized: true }, skipTrailingSlashRedirect: true }
    : { output: 'standalone' }),
  outputFileTracingRoot: __dirname,
  pageExtensions: sakuraExport ? ['sakura.tsx', ...pageExtensions] : ['server.tsx', 'server.ts', ...pageExtensions],
  env: { NEXT_PUBLIC_JAPANESE_HOME_PATH: sakuraExport ? '/' : '/jp' },
  transpilePackages: ['three', '@react-three/fiber', '@react-three/drei'],
};

export default nextConfig;
