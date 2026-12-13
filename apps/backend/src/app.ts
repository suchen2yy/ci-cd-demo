import express from 'express';

export type Release = {
  version: string;
  commit: string;
  session: string;
  slogan: string;
};

export function createApp(release: Release, ready = true) {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    res.set('X-Release', release.commit);
    next();
  });
  app.get('/api/hello', (_req, res) => {
    res.json({message: '欢迎来到余响唱片室', ...release});
  });
  app.get('/api/version', (_req, res) => {
    res.json({version: release.version, commit: release.commit});
  });
  app.get('/health', (_req, res) => {
    res.status(ready ? 200 : 503).type('text').send(ready ? 'ok' : 'not ready');
  });
  app.use((_req, res) => {
    res.status(404).json({error: 'route not found'});
  });
  return app;
}
