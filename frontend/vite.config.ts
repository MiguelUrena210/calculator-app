import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const target = loadEnv(mode, '.', '').API_PROXY_TARGET || 'http://localhost:8080';
  const server = { proxy: { '/api': target } };
  return {
    plugins: [react()],
    server,
    preview: server,
    test: { environment: 'jsdom', coverage: { include: ['src/**'] } },
  };
});
