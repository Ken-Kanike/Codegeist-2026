const byId = id => document.getElementById(id);
const reader = byId('reader');
const writer = byId('writer');
const next = byId('next');
let stage = 'undecided';

// Title, explanation, and the button that leads on.
const STORY = {
  undecided: ['Agreement needed', 'The report passes a number. The new function expects an object with amount and reason. Accept to update the report and reverse the landing order.', 'Accept agreement', 'accepted'],
  accepted: ['Agreement accepted', 'Both agents can work now. SAMPLE-12 has to land first. What if its agent forgets the agreement and adds a third parameter instead?', 'Land code that breaks the agreement', 'refused'],
  refused: ['Not landed', 'The landing check compared the code with the agreement. It does not match, so nothing lands, and the report still waits.', 'Repair the code and land it', 'changed'],
  changed: ['SAMPLE-12 landed', 'The repaired code matches the agreement. Now the report can land too.', 'Land the report', 'landed'],
  landed: ['Both landed', 'The report calls the function in the shape that was agreed. Nothing broke.'],
};

function render() {
  const { change, conflict, steps, plans, check, waiting } = AirspaceDemo.simulate(reader.value, writer.value, stage);
  const shown = stage === 'refused' ? [plans[0], 'not landed'] : plans;
  for (const [index, id] of ['readerStatus', 'writerStatus'].entries()) {
    byId(id).textContent = shown[index];
    byId(id).dataset.state = shown[index];
  }
  byId('before').textContent = '− ' + change.before;
  byId('after').textContent = '+ ' + change.after;
  byId('order').textContent = !steps.length ? 'Nothing left to land'
    : steps.length === 1 ? steps[0].workItem
    : steps[0].step === steps[1].step ? steps.map(s => s.workItem).join(' or ') + ' (either first)'
    : steps.map(s => s.workItem).join(' → ');
  const [title, reason, label] = conflict ? STORY[stage]
    : plans.includes('caution')
      ? ['Existing calls still work', 'The report uses the same function, but callers can omit the new reason parameter.']
      : ['Independent plans', 'The invoice report does not call calculateRefund. Either plan can land first.'];
  byId('headline').textContent = title;
  byId('reason').textContent = reason;
  const broken = stage === 'refused' && check.items.find(item => item.shapes);
  byId('check').hidden = !broken;
  if (broken) {
    byId('agreed').textContent = broken.shapes.agreed;
    byId('actual').textContent = broken.shapes.actual;
    byId('waiting').textContent = 'SAMPLE-14: ' + waiting.items.find(item => item.blocking).detail;
  }
  next.hidden = !label;
  next.textContent = label ?? '';
}
for (const select of [reader, writer]) select.onchange = () => { stage = 'undecided'; render(); };
next.onclick = () => {
  stage = STORY[stage][3];
  render();
  if (next.hidden) byId('reset').focus();
};
byId('reset').onclick = () => {
  reader.selectedIndex = writer.selectedIndex = 0;
  stage = 'undecided';
  render();
  reader.focus();
};
render();
