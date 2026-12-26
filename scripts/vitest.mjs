// Runs vitest from the working directory spelled with an upper-case drive
// letter. On Windows a shell may start in `c:\…` (some editor terminals do).
// Vitest is then loaded twice, once per spelling, and every test file fails
// with "Cannot read properties of undefined (reading 'config')". A setting in
// vitest.config.ts comes too late for that. Elsewhere this changes nothing.
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const { status } = spawnSync(
  process.execPath,
  [join(cwd, 'node_modules/vitest/vitest.mjs'), ...process.argv.slice(2)],
  { cwd, stdio: 'inherit' },
);
process.exit(status ?? 1);
