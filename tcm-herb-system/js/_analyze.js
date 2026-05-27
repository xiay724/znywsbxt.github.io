const fs = require('fs');
const content = fs.readFileSync('d:/代码/tcm-herb-system/js/data.js', 'utf8');
const names = [];
const regex = /name: "([^"]+)"/g;
let m;
while ((m = regex.exec(content)) !== null) names.push(m[1]);
fs.writeFileSync('d:/代码/tcm-herb-system/js/_existing_names.txt', names.join('\n'), 'utf8');
console.log('Total: ' + names.length + ' herb names written to _existing_names.txt');
// Also get categories
const cats = content.match(/category: "([^"]+)"/g).map(m => m.match(/"([^"]+)"/)[1]);
const catCount = {};
cats.forEach(c => { catCount[c] = (catCount[c] || 0) + 1; });
const sorted = Object.entries(catCount).sort((a,b) => b[1]-a[1]);
sorted.forEach(([c,n]) => console.log(n + ' | ' + c));