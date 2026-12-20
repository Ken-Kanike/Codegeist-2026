const byId = id => document.getElementById(id);
const reader = byId('reader');
const writer = byId('writer');
const accept = byId('accept');

function render(accepted = false) {
  const { change, conflict, steps, verdicts } = AirspaceDemo.simulate(reader.value, writer.value, accepted);
  for (const [index, id] of ['readerStatus', 'writerStatus'].entries()) {
    byId(id).textContent = verdicts[index];
    byId(id).dataset.state = verdicts[index];
  }
  byId('before').textContent = '− ' + change.before;
  byId('after').textContent = '+ ' + change.after;
  const parallel = steps[0].step === steps[1].step;
  byId('order').textContent = steps.map(s => s.workItem).join(parallel ? ' or ' : ' → ')
    + (parallel ? ' (either first)' : '');
  const [title, reason] = conflict
    ? accepted
      ? ['Agreement accepted', 'Land the new function first. The report can then call it with the agreed amount and reason.']
      : ['Agreement needed', 'The report passes a number. The new function expects an object with amount and reason. Accept to update the report and reverse the landing order.']
    : verdicts.includes('caution')
      ? ['Existing calls still work', 'The report uses the same function, but callers can omit the new reason parameter.']
      : ['Independent plans', 'The invoice report does not call calculateRefund. Either plan can land first.'];
  byId('headline').textContent = title;
  byId('reason').textContent = reason;
  accept.hidden = !conflict || accepted;
}
for (const select of [reader, writer]) select.onchange = () => render();
accept.onclick = () => {
  render(true);
  byId('reset').focus();
};
byId('reset').onclick = () => {
  reader.selectedIndex = writer.selectedIndex = 0;
  render();
  reader.focus();
};
render();
