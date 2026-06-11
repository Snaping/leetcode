import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 纯前端 SPA。worker: { format: 'es' } 让沙盒 runner worker 以 ES module 形式打包。
export default defineConfig({
  plugins: [react()],
  worker: {
    format: 'es',
  },
});
