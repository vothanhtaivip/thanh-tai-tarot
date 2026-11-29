import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import apiReadHandler from './api/read.ts';

function localApiReadPlugin(mode: string): Plugin {
  return {
    name: 'local-api-read-middleware',
    configureServer(server) {
      const env = loadEnv(mode, process.cwd(), '');
      for (const k of [
        'GEMINI_API_KEY',
        'GEMINI_MODEL',
        'GROQ_API_KEY',
        'GROQ_MODEL',
        'OPENROUTER_API_KEY',
        'OPENROUTER_MODEL',
        'DAILY_FREE_LIMIT',
      ]) {
        if (env[k] && !process.env[k]) {
          process.env[k] = env[k];
        }
      }

      server.middlewares.use('/api/read', (req, res, next) => {
        if (req.method === 'POST' || req.method === 'OPTIONS') {
          apiReadHandler(req, res).catch(next);
        } else {
          next();
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), localApiReadPlugin(mode)],
}));
