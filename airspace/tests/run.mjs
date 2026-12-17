// VS Code terminals on Windows open "c:\..." while Node resolves "C:\...". Vitest then loads
// itself twice and every file fails. Starting it from the true path avoids that.
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import path from 'node:path';

const root = realpathSync.native(process.cwd()).replace(/^[a-z]:/, (d) => d.toUpperCase());
const bin = path.join(root, 'node_modules', 'vitest', 'vitest.mjs');
process.exitCode = spawnSync(process.execPath, [bin, 'run', ...process.argv.slice(2)], { cwd: root, stdio: 'inherit' }).status ?? 1;
