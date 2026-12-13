import { readFileSync } from 'node:fs';
import { createApp, type Release } from './app.js';

const port: number = Number(process.env.PORT ?? 3000);
const release = JSON.parse(readFileSync(new URL('../release.json',import.meta.url),'utf8')) as Release;
const app = createApp(release, process.env.READINESS === 'available');
const server = app.listen(port, '127.0.0.1', () => {
  console.log(`Listening on 127.0.0.1:${port} | ${release.version} | ${release.commit}`);
});
process.on('SIGTERM', () => server.close());
