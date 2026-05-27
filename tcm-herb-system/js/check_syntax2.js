const fs = require('fs');
const content = fs.readFileSync('d:/代码/tcm-herb-system/js/data.js', 'utf8');

try {
  const fn = new Function(content + '; return HERB_DATABASE.length;');
  const len = fn();
  console.log('OK - ' + len + ' herbs loaded');
} catch(e) {
  console.log('Syntax Error: ' + e.message);
  console.log('Stack: ' + e.stack);
}