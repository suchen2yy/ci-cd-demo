import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {readFileSync} from 'node:fs';

const edition = JSON.parse(readFileSync(new URL('../../release.json',import.meta.url),'utf8'));
export default defineConfig({
  plugins:[react()],
  base:'./',
  define:{__EDITION__:JSON.stringify({...edition,commit:process.env.RELEASE_SHA || 'development'})},
  server:{proxy:{'/api':'http://127.0.0.1:3000','/health':'http://127.0.0.1:3000'}}
});
