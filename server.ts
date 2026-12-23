import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const distPath = path.resolve(__dirname, 'dist');
const isProduction =
  process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';

async function startServer() {
  const app = express();

  app.get('/healthz', (_req, res) => {
    res.status(200).json({ ok: true, service: 'stripebound' });
  });

  if (isProduction && fs.existsSync(path.join(distPath, 'index.html'))) {
    app.use(
      '/assets',
      express.static(path.join(distPath, 'assets'), { maxAge: '7d', immutable: true })
    );
    app.use(
      '/src/assets',
      express.static(path.join(distPath, 'src/assets'), { maxAge: '7d' })
    );
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Stripebound running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
