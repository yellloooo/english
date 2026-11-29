import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Also generates a self-contained dist/play-offline.html that works when
      // double-clicked directly over file:// without a local HTTP server.
      {
        name: 'emit-offline-singlefile',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const assetsDir = path.resolve(distDir, 'assets');
          const indexHtmlPath = path.resolve(distDir, 'index.html');
          if (!fs.existsSync(indexHtmlPath) || !fs.existsSync(assetsDir)) {
            return;
          }

          const assetFiles = fs.readdirSync(assetsDir);
          const jsFile = assetFiles.find((f) => f.endsWith('.js'));
          const cssFile = assetFiles.find((f) => f.endsWith('.css'));
          if (!jsFile || !cssFile) {
            return;
          }

          let jsCode = fs.readFileSync(path.resolve(assetsDir, jsFile), 'utf-8');
          const cssCode = fs.readFileSync(path.resolve(assetsDir, cssFile), 'utf-8');

          // Inline bundled images as base64 data URIs
          jsCode = jsCode.replace(
            /new URL\("([^"]+\.(?:jpg|jpeg|png|webp|svg))",\s*import\.meta\.url\)\.href/g,
            (match, fileName: string) => {
              const imgPath = path.resolve(assetsDir, fileName);
              if (!fs.existsSync(imgPath)) {
                return match;
              }
              const ext = path.extname(fileName).toLowerCase().replace('.', '');
              const mime =
                ext === 'jpg' || ext === 'jpeg'
                  ? 'image/jpeg'
                  : ext === 'svg'
                  ? 'image/svg+xml'
                  : `image/${ext}`;
              const b64 = fs.readFileSync(imgPath).toString('base64');
              return JSON.stringify(`data:${mime};base64,${b64}`);
            }
          );

          // Convert ES module output to classic IIFE so file:// does not hit CORS
          const transformed = esbuild.transformSync(jsCode, {
            format: 'iife',
            target: 'es2020',
          });
          const safeJs = transformed.code.replace(/<\/script>/gi, '<\\/script>');
          const safeCss = cssCode.replace(/<\/style>/gi, '<\\/style>');

          let html = fs.readFileSync(indexHtmlPath, 'utf-8');
          html = html.replace(
            /<link\s+rel="stylesheet"[^>]*href="[^"]*\.css"[^>]*>/i,
            `<style>${safeCss}</style>`
          );
          html = html.replace(
            /<script\s+type="module"[^>]*src="[^"]*\.js"[^>]*><\/script>/i,
            `<script>${safeJs}</script>`
          );

          fs.writeFileSync(path.resolve(distDir, 'play-offline.html'), html, 'utf-8');
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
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
