// Run node site/build-demo.mjs from airspace after changing the simulation or rules.
import { build } from 'vite';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const site = fileURLToPath(new URL('.', import.meta.url));
const [bundle] = await build({
  root: site, configFile: false, publicDir: false,
  build: {
    write: false,
    lib: { entry: 'simulation.ts', name: 'AirspaceDemo', formats: ['iife'], fileName: () => 'rules.js' },
  },
});
await writeFile(new URL('rules.js', import.meta.url), bundle.output[0].code);
