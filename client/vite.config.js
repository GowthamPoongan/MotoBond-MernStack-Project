import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';
import { publicPages } from '../shared/metadata.js';
import { catalogSeed } from '../shared/content.js';
import { story } from '../shared/story.js';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, projectRoot, ''), ...process.env };
  const origin = env.PUBLIC_SITE_URL ? new URL(env.PUBLIC_SITE_URL).origin : '';
  if (origin && !/^https?:\/\//.test(origin)) throw new Error('PUBLIC_SITE_URL must be an HTTP(S) URL.');
  return {
    envDir: projectRoot,
    plugins: [react(), tailwind(), {
      name: 'motobond-seo',
      transformIndexHtml(html) {
        if (!origin) return html;
        return { html, tags: [
          { tag: 'link', attrs: { rel: 'canonical', href: origin + '/' }, injectTo: 'head' },
          { tag: 'meta', attrs: { property: 'og:url', content: origin + '/' }, injectTo: 'head' },
          { tag: 'meta', attrs: { property: 'og:image', content: origin + '/assets/hero-tape-rolls.webp' }, injectTo: 'head' }
        ] };
      },
      generateBundle() {
        const robots = 'User-agent: *\nDisallow: /api/\nDisallow: /admin\nDisallow: /employee\n';
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots + (origin ? 'Sitemap: ' + origin + '/sitemap.xml\n' : '') });
        if (origin) {
          const paths = [...Object.keys(publicPages), ...catalogSeed(story).map(p=>'/products/'+p.slug)];
          const locations = paths.map(route => '  <url><loc>' + origin + route + '</loc></url>').join('\n');
          this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + locations + '\n</urlset>\n' });
        }
      }
    }],
    build: {
      rollupOptions: { output: { manualChunks(id) {
        if (id.includes('/node_modules/gsap/')) return 'scroll-motion';
      } } }
    },
    server: {
      port: 5173, strictPort: true,
      proxy: { '/api': { target: 'http://127.0.0.1:' + (env.PORT || 4000) } }
    }
  };
});
