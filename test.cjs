// Run the dashboard's real calculations and form handlers with a minimal DOM stub.
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const elements = {}
const element = () => ({
  classList: { toggle() {}, remove() {} },
  addEventListener() {}, showModal() {}, close() {}
})
const document = {
  body: element(),
  querySelector: selector => elements[selector] ??= element(),
  querySelectorAll: () => [],
  fonts: { ready: Promise.resolve() }
}
const context = {
  assert, console, document,
  window: { addEventListener() {}, scrollTo() {} },
  localStorage: { getItem: () => null, setItem() {} },
  FormData: function () { return Object.entries(context.data) }
}
const source = fs.readFileSync(__dirname + '/dist/app.js', 'utf8')
vm.runInNewContext(source + `
function checkTotals(expected) {
  assert.equal(JSON.stringify(stats(month)), JSON.stringify(expected))
}
function submit(record) {
  globalThis.data = record
  form.onsubmit({ preventDefault() {} })
}
checkTotals([12480,3460,9020])
assert.equal(statusOf({due:'2000-01-01',paid:''}), 'Overdue')
assert.equal(statusOf({due:today,paid:''}), 'Pending')
assert.equal(statusOf({due:today,paid:today}), 'Paid')
review()
assert.equal(month, 'all')
assert.equal(($('.scroll').innerHTML.match(/INV-/g)||[]).length,3)
assert.equal(sum(db.bills.filter(b=>!b.paid)),5100)
go(3)
edit(3)
submit({name:'Sample', email:''})
go(1)
edit(1)
const invoice = {client:'7',amount:'250',date:today,due:today,paid:''}
submit(invoice)
checkTotals([12480,3460,9020])
edit(1,1064)
submit({...invoice,paid:today})
checkTotals([12730,3460,9270])
go(2)
edit(2)
submit({name:'Office',category:'Operations',amount:'100.25',date:today})
go(0)
checkTotals([12730,3560.25,9169.75])
assert.equal(stats(shift(-1))[0],10350)
console.log('Passed: receivables, invoice states, payment recognition, expenses and month isolation.')
`, context)
