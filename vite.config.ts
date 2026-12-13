import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const rootDir = import.meta.dirname;

export default defineConfig(() => {
  return {
    plugins: [
      {
        name: 'serve-standalone-index-html',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const urlPath = (req.url || '/').split('?')[0];
            if (urlPath === '/' || urlPath === '/index.html') {
              const htmlPath = path.resolve(rootDir, 'index.html');
              const html = fs.readFileSync(htmlPath, 'utf-8');
              res.statusCode = 200;
              res.setHeader('Content-Type', 'text/html; charset=utf-8');
              res.end(html);
              return;
            }
            next();
          });
        },
      },
      react(),
      tailwindcss(),
      // Preserves the single-file standalone index.html in dist/, copies src/assets, and removes duplicate dist/assets.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(rootDir, 'dist');
          const srcHtml = path.resolve(rootDir, 'index.html');
          if (fs.existsSync(distDir) && fs.existsSync(srcHtml)) {
            fs.copyFileSync(srcHtml, path.resolve(distDir, 'index.html'));
          }
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          const dupBundledAssets = path.resolve(distDir, 'assets');
          if (fs.existsSync(dupBundledAssets)) {
            fs.rmSync(dupBundledAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    optimizeDeps: {
      entries: [],
    },
    build: {
      rollupOptions: {
        external: ['three', /^three\/addons\//],
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(rootDir, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
