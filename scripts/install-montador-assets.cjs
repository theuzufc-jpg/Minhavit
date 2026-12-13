/* Install the versioned, compressed photographs and typefaces for the three visual builders. */
const { execFileSync } = require('node:child_process');
const { resolve } = require('node:path');
const cwd = resolve(__dirname, '..');
const pack = resolve(cwd, 'design-assets/montadores.tar.gz');
const files = execFileSync('tar', ['-tzf', pack], { cwd, encoding: 'utf8' }).trim().split('\n');
if (files.some((file) => !/^public\/montadores\/(burger|pizza|sushi)\/(img\/)?[a-zA-Z0-9_-]+\.(webp|png|jpg|ttf|woff2)$/.test(file))) {
  throw new Error('O pacote das bancadas contém um caminho inesperado.');
}
execFileSync('tar', ['-xzf', pack, '-C', cwd], { cwd, stdio: 'inherit' });
