const fs = require('fs');
const content = fs.readFileSync('d:/代码/tcm-herb-system/js/data.js', 'utf8');
const catRegex = /category: "([^"]+)"/g;
const nameRegex = /name: "([^"]+)"/g;
const cats = {};
let m;
while ((m = catRegex.exec(content)) !== null) {
  const k = m[1];
  cats[k] = (cats[k] || 0) + 1;
}
const arr = Object.entries(cats).sort((a, b) => b[1] - a[1]);
let out = '';
arr.forEach(([k, v]) => { out += v + ': ' + k + '\n'; });
out += '\nTotal categories: ' + arr.length + '\n';
out += 'Total herbs: ' + Object.values(cats).reduce((a, b) => a + b, 0) + '\n';
fs.writeFileSync('d:/代码/tcm-herb-system/js/_cat_analysis.txt', out, 'utf8');
console.log(out);