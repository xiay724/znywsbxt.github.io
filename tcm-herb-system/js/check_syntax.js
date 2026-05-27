const fs = require('fs');
const content = fs.readFileSync('d:/代码/tcm-herb-system/js/data.js', 'utf8');

try {
  eval(content);
  console.log('Syntax OK');
} catch(e) {
  console.log('Error: ' + e.message);
  
  // Find the line number
  const lines = content.split('\n');
  console.log('Total lines: ' + lines.length);
  
  // Try to find the problematic area
  // Check for common issues: unmatched braces, missing commas
  let braceCount = 0;
  for (let i = 0; i < lines.length; i++) {
    for (const ch of lines[i]) {
      if (ch === '{') braceCount++;
      if (ch === '}') braceCount--;
    }
    if (i < 10 || i > lines.length - 10) {
      console.log('Line ' + (i+1) + ' (braces=' + braceCount + '): ' + lines[i].substring(0, 100));
    }
  }
  console.log('Final brace count: ' + braceCount);
}