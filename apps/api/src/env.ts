import { config } from 'dotenv';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

// Resolve env files from this package, not from the caller's current directory.
// API workspace scripts run with apps/api as cwd, while root scripts may run
// from the monorepo root. Existing process env (for example Render secrets)
// always takes precedence because dotenv does not override by default.
let directory = __dirname;
let apiRoot: string | undefined;
while (true) {
  const packageJson = resolve(directory, 'package.json');
  if (existsSync(packageJson)) {
    try {
      if (JSON.parse(readFileSync(packageJson, 'utf8')).name === '@shannon/api') {
        apiRoot = directory;
        break;
      }
    } catch {
      // Keep searching upward if a package manifest cannot be read.
    }
  }
  const parent = dirname(directory);
  if (parent === directory) break;
  directory = parent;
}

if (apiRoot) {
  config({ path: resolve(apiRoot, '.env') });
  config({ path: resolve(apiRoot, '..', '.env') });
}
