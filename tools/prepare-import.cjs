// Produce a disconnected template without changing the source export.
const fs = require('node:fs');
const path = require('node:path');
const source = require('../madatory.json');

function prepareImport() {
  const nodes = source.nodes.filter(n => n.type !== 'n8n-nodes-base.stickyNote')
    .map(({ name, type, typeVersion, position, parameters }) => {
      const params = structuredClone(parameters);
      if (type === 'n8n-nodes-base.webhook') params.path = 'sample-order-check';
      if (type === 'n8n-nodes-base.googleSheets') params.sheetId = 'REPLACE_WITH_TEST_SHEET_ID';
      if (type === 'n8n-nodes-base.gmail') params.sendTo = 'demo@example.invalid';
      return { name, type, typeVersion, position, parameters: params };
    });
  return { name: 'Order stock check (demo)', active: false, nodes, connections: source.connections };
}

if (require.main === module) {
  const file = path.resolve(__dirname, '..', 'order-demo.local.json');
  fs.writeFileSync(file, JSON.stringify(prepareImport(), null, 2) + '\n', { flag: 'wx' });
  console.log('Created order-demo.local.json. Keep the demo inactive and use test data only.');
}

module.exports = { prepareImport };
