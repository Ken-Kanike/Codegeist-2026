// Copies the committed airspace/ folder into the public repository next to this one.
//   node tools/publish.mjs [path to the public repository]
// It changes files there and shows the result. It never commits and never pushes.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const here = path.join(import.meta.dirname, '..');
const target = path.resolve(process.argv[2] ?? path.join(here, '..', 'Airspace'));
const run = (cwd, ...args) => execFileSync('git', ['-C', cwd, ...args], { maxBuffer: 256e6 });
const lines = (cwd, ...args) => run(cwd, ...args).toString('utf8').split('\0').filter(Boolean);
const stop = (text) => { console.error(`publish: ${text}`); process.exit(1); };

if (!existsSync(path.join(target, '.git'))) stop(`${target} is not a git repository.`);
if (!/[/:]Ken-Kanike\/Airspace(\.git)?\s*$/i.test(run(target, 'remote', 'get-url', 'origin').toString())) stop(`${target} is not the public Airspace repository.`);
if (run(target, 'status', '--porcelain').length) stop('The public repository has changes that are not committed. Look at them first.');
if (run(here, 'status', '--porcelain', '--', 'airspace').length) stop('airspace/ has changes that are not committed. Commit them first.');

// Files marked export-ignore in airspace/.gitattributes are our own notes and stay here.
const all = lines(here, 'ls-files', '-z', '--', 'airspace').map((f) => f.slice('airspace/'.length));
const asked = execFileSync('git', ['-C', path.join(here, 'airspace'), 'check-attr', '-z', '--stdin', 'export-ignore'], { input: all.join('\0') }).toString('utf8').split('\0');
const held = new Set(all.filter((_, i) => asked[i * 3 + 2] === 'set'));
const files = all.filter((f) => !held.has(f)).map((name) => ({ name, body: run(here, 'show', `HEAD:airspace/${name}`) }));

// Our own .gitattributes names those notes, so the public copy gets a plain one.
files.push({ name: '.gitattributes', body: Buffer.from('* text=auto eol=lf\n') });

// Nothing private may leave. A hit stops everything before a single file is written.
const secret = /dhruv|junai[^d]|[A-Za-z]:\\Users\\|[\w-]+\.atlassian\.net|-----BEGIN|ATATT3|console\/install\/|ghp_|github_pat_|sk-ant-|[\w.+-]+@(gmail|outlook|hotmail|yahoo)\./i;
// Dhruv's name as owner is public on purpose. Anything else with his name is a work note.
const owner = /Dhruv Save|DHRUV-SAVE21/g;
// Our own install link is public since the submission. Any other install link still stops the copy.
const install = /https:\/\/developer\.atlassian\.com\/console\/install\/eb2f16bb-7b70-4ad4-8b74-440f247c69a1\?[^\s)"]+/g;
const hits = files.filter(({ name }) => !/\.(png|woff2)$/.test(name)).flatMap(({ name, body }) =>
  body.toString('utf8').replaceAll(owner, '').replaceAll(install, '').split('\n').flatMap((text, i) => (secret.test(text) ? [`${name}:${i + 1}`] : [])));
if (hits.length) stop(`These lines look private:\n  ${hits.join('\n  ')}`);

const keep = new Set(files.map((f) => f.name));
for (const old of lines(target, 'ls-files', '-z')) if (!keep.has(old)) rmSync(path.join(target, old), { force: true });
for (const { name, body } of files) {
  mkdirSync(path.dirname(path.join(target, name)), { recursive: true });
  writeFileSync(path.join(target, name), body);
}
console.log(`${files.length} files copied to ${target}. Left out: ${[...held].join(', ')}.`);
console.log(readFileSync(path.join(target, 'README.md'), 'utf8').split('\n')[0]);
console.log(run(target, 'status', '--short').toString() || 'Nothing changed.');
