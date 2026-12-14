import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: { '@instinct/files': path.resolve(__dirname, 'src/files-runtime.tsx') }
    },
    build: { outDir: 'dist', assetsDir: 'assets' }
});
