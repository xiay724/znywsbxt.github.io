const fs = require('fs');
const content = fs.readFileSync('d:/代码/tcm-herb-system/js/data.js', 'utf8');

// Find byte offset where parsing fails
for (let len = content.length; len > 0; len = Math.floor(len * 0.9)) {
  try {
    new Function(content.substring(0, len) + ';');
  } catch(e) {
    continue;
  }
  // First length that works, now binary search for the exact position
  let ok = len;
  let bad = content.length;
  while (bad - ok > 1) {
    const mid = Math.floor((ok + bad) / 2);
    try {
      new Function(content.substring(0, mid) + ';');
      ok = mid;
    } catch(e) {
      bad = mid;
    }
  }
  
  const around = content.substring(Math.max(0, ok - 200), Math.min(content.length, bad + 200));
  console.log('Error position: ' + bad);
  console.log('Context around error:');
  console.log(around);
  break;
}