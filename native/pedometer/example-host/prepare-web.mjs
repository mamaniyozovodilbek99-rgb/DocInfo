import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

// Rebuild only this example host's generated www; the deployed web source is untouched.
const source = fileURLToPath(new URL('../../../shifotop/Shifotop/', import.meta.url));
const output = fileURLToPath(new URL('./www/', import.meta.url));
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });
await build({
  entryPoints: [fileURLToPath(new URL('./native-entry.js', import.meta.url))],
  outfile: fileURLToPath(new URL('./www/assets/shifo-native-bootstrap.js', import.meta.url)),
  bundle: true, format: 'iife', platform: 'browser', target: ['safari15'], minify: false,
  // The local file:.. plugin is a symlink. Resolve its peer from this host.
  preserveSymlinks: true
});
for (const page of ['index.html', 'free-home.html']) {
  const target = new URL('./www/' + page, import.meta.url);
  const html = await readFile(target, 'utf8');
  // free-home.html intentionally uses an implicit head. The local bootstrap is
  // synchronous and precedes every app script, including synchronous body scripts.
  if (!/<script\b/i.test(html)) throw new Error('Missing script insertion point in ' + page);
  await writeFile(target, html.replace(/<script\b/i, '<script src="./assets/shifo-native-bootstrap.js"></script>\n$&'));
}
console.log('Prepared local native host assets in example-host/www. No web source files changed.');
