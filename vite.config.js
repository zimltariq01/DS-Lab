import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Absolute site URL for social preview tags, e.g. SITE_URL=https://ds-lab.vercel.app
// On Vercel it is filled in automatically. Without it the tags use relative paths.
const site = (() => {
  const raw = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : '');
  return raw ? raw.replace(/\/?$/, '/') : '';
})();
const siteUrl = { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', site) };

// base './' makes the build work from any folder (GitHub Pages, Netlify, Vercel, a zip).
export default defineConfig({
  plugins: [react(), siteUrl],
  base: './',
  build: {
    rollupOptions: {
      output: {
        // Heavy libraries get their own long-cached chunks.
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('chart.js') || id.includes('react-chartjs-2')) return 'chart';
          if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils')) return 'motion';
          if (id.includes('react-router') || id.includes('@remix-run')) return 'router';
          if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/')) return 'react';
          return 'vendor';
        },
      },
    },
  },
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
  },
});
