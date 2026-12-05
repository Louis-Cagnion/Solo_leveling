import {bindings, defineConfig} from 'cf/config';
import * as entrypoint from './src/index.js' with {type: 'cf-worker'};

/*
 * Worker de la mémoire des visites. Le secret SYNC_KEY n'est jamais écrit ici : il se
 * téléverse avec `cf deploy --secrets-file` depuis un fichier hors dépôt.
 */
export default defineConfig({
  worker: {
    name: 'progression-system-sync',
    entrypoint,
    compatibilityDate: '2026-12-01',
    env: {
      VISITS: bindings.kv({id: 'ab4f03bd93d34468b5cf14ec5d5335ee'}),
      ALLOWED_ORIGINS: bindings.text('https://louis-cagnion.github.io,http://localhost:8765'),
      SYNC_KEY: bindings.secret(),
    },
  },
});
