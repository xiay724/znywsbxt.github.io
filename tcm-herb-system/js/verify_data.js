const fs = require('fs');
const c = fs.readFileSync('d:/代码/tcm-herb-system/js/data.js', 'utf8');
const matches = c.match(/name: "([^"]+)"/g);
console.log('Total herbs in data.js: ' + matches.length);
console.log('File size: ' + (c.length / 1024 / 1024).toFixed(2) + ' MB');

const names = new Set();
const idMatch = c.match(/id: (\d+)/g);
if (idMatch) {
  const lastId = idMatch[idMatch.length - 1].match(/\d+/)[0];
  console.log('Last herb ID: ' + lastId);
}