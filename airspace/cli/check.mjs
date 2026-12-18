import { reliesOnOf } from './scan.mjs';

/**
 * The pull request check. Looks at every file in the repository, not only the changed ones.
 *   broken: the file still imports a name that no longer exists. That cannot work.
 *   look:   the file relies on something whose shape changed, and this branch did not touch the file.
 */
export function checkChanges(changes, sources, changedFiles, read, exists) {
  const users = new Map();
  for (const file of sources) {
    for (const id of reliesOnOf(file, read(file), exists, read)) users.set(id, [...(users.get(id) ?? []), file]);
  }
  return changes.map((line) => {
    const [contract, kind, ...shapes] = line.split(' | ');
    const [before, after] = shapes.join(' | ').split('==>').map((s) => s.trim());
    const named = users.get(contract) ?? [];
    // "import * as x" uses the whole file. We cannot tell whether it uses this name.
    const whole = users.get(`${contract.slice(0, contract.lastIndexOf('#'))}#*`) ?? [];
    const gone = kind === 'remove' || kind === 'rename';
    const untouched = (files) => files.filter((f) => !changedFiles.includes(f));
    return { contract, kind, before, after, broken: gone ? named : [], look: kind === 'add' ? [] : untouched(gone ? whole : [...new Set([...named, ...whole])]) };
  });
}

const code = (text) => `\`${text.replace(/`/g, "'")}\``;

export function toMarkdown(report) {
  const shared = report.filter((r) => r.kind !== 'add');
  if (!shared.length) return '## Airspace\n\nNo shared function, type or class changed shape.';
  const broken = shared.filter((r) => r.broken.length);
  const lines = ['## Airspace', '', broken.length ? '**Broken: some files import a name that is gone.**' : 'No file imports a name that is gone.', ''];
  for (const r of shared) {
    lines.push(`### ${code(r.contract)} (${r.kind})`, '', `- Before: ${code(r.before || 'nothing')}`, `- After: ${code(r.after || 'nothing')}`);
    if (r.broken.length) lines.push(`- **Broken in:** ${r.broken.map(code).join(', ')}`);
    if (r.look.length) lines.push(`- Relies on it, not changed here. Please look: ${r.look.map(code).join(', ')}`);
    lines.push('');
  }
  return lines.join('\n').trim();
}
