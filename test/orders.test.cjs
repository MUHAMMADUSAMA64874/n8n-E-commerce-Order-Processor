// Only run against a trusted checkout. The three local Function nodes contain JavaScript.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const test = require('node:test');
const workflow = require('../madatory.json');
const { inventory, orders } = require('../examples/orders.json');

const nodes = new Map(workflow.nodes.map(n => [n.name, n]));
const item = json => ({ json });
const target = (name, output = 0) => workflow.connections[name].main[output][0].node;

function run(name, context) {
  const node = nodes.get(name);
  assert.equal(node.type, 'n8n-nodes-base.function');
  const source = '(function () {\n' + node.parameters.functionCode + '\n})()';
  return vm.runInNewContext(source, context, { timeout: 1000, filename: name });
}

function parse(items) {
  return run('Parse Order Items', { $json: { query: { items } } });
}

function processOrder(lines) {
  const parsed = parse(JSON.stringify(lines));
  const outputs = { 'Parse Order Items': parsed, 'Get Inventory': inventory.map(item) };
  const $items = name => outputs[name];
  const [checked] = run('Inventory Check', { $items });
  const [record] = run('Process Order', { $items, $node: { 'Inventory Check': checked } });
  return record.json;
}

test('webhook, stock and notification connections match the examples', () => {
  assert.equal(target('Order Webhook'), 'Parse Order Items');
  assert.equal(target('Parse Order Items'), 'Get Inventory');
  assert.equal(target('Get Inventory'), 'Inventory Check');
  assert.equal(target('Inventory Check'), 'All Items In Stock?');
  const checks = nodes.get('All Items In Stock?').parameters.conditions.conditions;
  assert.equal(checks.length, 1);
  assert.equal(checks[0].leftValue, '={{ $json.allInStock }}');
  assert.equal(checks[0].operator.operation, 'true');
  for (const branch of [0, 1]) assert.equal(target('All Items In Stock?', branch), 'Process Order');
  assert.equal(target('Process Order'), 'Check Stock Status');
  const [status] = nodes.get('Check Stock Status').parameters.conditions.conditions;
  assert.equal(status.leftValue, '={{ $json.status }}');
  assert.equal(status.operator.operation, 'equals');
  assert.equal(status.rightValue, 'SUCCESS');
  const response = nodes.get('Respond to Webhook').parameters.responseBody;
  for (const key of ['status', 'responseMessage', 'orderId']) assert.ok(response.includes('.json.' + key));
});

for (const { name, items, expected } of orders) {
  test(name, () => {
    const record = processOrder(items);
    assert.equal(record.status, expected.status);
    assert.equal(record.itemsInPacking, expected.packed);
    assert.equal(record.itemsOutOfStock, expected.missing);
    assert.equal(record.readyForShipping, expected.status === 'SUCCESS');
    assert.match(record.orderId, /^ORD-\d+$/);
    const route = target('Check Stock Status', record.status === 'SUCCESS' ? 0 : 1);
    assert.equal(route, expected.route);
    assert.equal(target(route), 'Respond to Webhook');
  });
}

test('duplicate SKUs at exact stock produce one packing line and preserve original inputs', () => {
  const result = processOrder([{ sku: 'mug-01', qty: '2' }, { sku: ' MUG-01 ', qty: 3 }]);
  assert.equal(result.originalOrder.length, 2);
  assert.equal(result.summary.uniqueSkusOrdered, 1);
  assert.equal(result.packingList.length, 1);
  assert.equal(result.packingList[0].quantity, 5);
});

test('invalid or empty orders fail before inventory lookup', () => {
  for (const raw of [undefined, 'broken', '{}', '[]', '[null]']) {
    assert.throws(() => parse(raw), /items|sku/i);
  }
  for (const qty of [undefined, null, false, true, [], 0, -1, 0.5, ' ', '0', 'NaN', 'Infinity', 1e20]) {
    assert.throws(() => parse([{ sku: 'MUG-01', qty }]), /qty/i);
  }
  assert.throws(() => parse([{ sku: '  ', qty: 1 }]), /sku/i);
});

test('the demo keeps the order logic but excludes instance-specific settings', () => {
  const { prepareImport } = require('../tools/prepare-import.cjs');
  const demo = prepareImport();
  assert.equal(demo.active, false);
  assert.deepEqual(demo.connections, workflow.connections);
  const serialized = JSON.stringify(demo);
  for (const name of ['Order Webhook', 'Get Inventory', 'Email Warehouse Team', 'Email Inventory Manager']) {
    const params = nodes.get(name).parameters;
    const original = params.path || params.sheetId || params.sendTo;
    assert.ok(!serialized.includes(original), name + ' still contains a source setting');
  }
  for (const n of demo.nodes) {
    assert.ok(!n.credentials && !n.webhookId && !n.id);
    if (n.type === 'n8n-nodes-base.gmail') assert.equal(n.parameters.sendTo, 'demo@example.invalid');
    if (n.type === 'n8n-nodes-base.function') {
      assert.equal(n.parameters.functionCode, nodes.get(n.name).parameters.functionCode);
    }
  }
  assert.ok(!demo.meta && !demo.pinData);
});
