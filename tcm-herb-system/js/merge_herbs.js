const fs = require('fs');

// Read all generate files
function loadHerbs(filePath) {
  if (!fs.existsSync(filePath)) {
    console.log('File not found: ' + filePath);
    return [];
  }
  const content = fs.readFileSync(filePath, 'utf8');
  const match = content.match(/const NEW_HERBS = \[([\s\S]*?)\];/);
  if (!match) {
    console.log('No NEW_HERBS found in ' + filePath);
    return [];
  }
  const arrStr = '[' + match[1] + ']';
  try {
    const func = new Function('genHerb', 'return ' + arrStr);
    function genHerb(data) {
      const [name, pinyin, latin, category, type, origin, nature, meridians, efficacy, usage, compatibility, contraindications, combinations, diseases, toxicity, processing, storage] = data;
      return {name, pinyin, latin, category, type, origin, nature, meridians, efficacy, usage, compatibility, contraindications, combinations, diseases, toxicity, processing: processing || '除去杂质，洗净，切段，干燥。', storage: storage || '置通风干燥处'};
    }
    return func(genHerb);
  } catch(e) {
    console.log('Error parsing ' + filePath + ': ' + e.message);
    return [];
  }
}

const part1 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs.js');
const part2 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs2.js');
const part3 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs3.js');
const part4 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs4.js');
const part5 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs5.js');
const part6 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs6.js');
const part7 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs7.js');
const part8 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs8.js');
const part9 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs9.js');
const part10 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs10.js');
const part11 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs11.js');
const part12 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs12.js');
const part13 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs13.js');
const part14 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs14.js');
const part15 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs15.js');
const part16 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs16.js');
const part17 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs17.js');
const part18 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs18.js');
const part19 = loadHerbs('d:/代码/tcm-herb-system/js/generate_herbs19.js');

const allNew = [...part1, ...part2, ...part3, ...part4, ...part5, ...part6, ...part7, ...part8, ...part9, ...part10, ...part11, ...part12, ...part13, ...part14, ...part15, ...part16, ...part17, ...part18, ...part19];
console.log('Total new herbs loaded: ' + allNew.length);

// Read existing data
const dataContent = fs.readFileSync('d:/代码/tcm-herb-system/js/data_backup_1392.js', 'utf8');
const existingMatch = dataContent.match(/const HERB_DATABASE = \[([\s\S]*?)\];/);
if (!existingMatch) {
  console.log('Cannot parse data.js');
  process.exit(1);
}

// Get existing names for dedup
const existingNames = new Set();
const nameRegex = /name: "([^"]+)"/g;
let m;
while ((m = nameRegex.exec(existingMatch[1])) !== null) {
  existingNames.add(m[1]);
}
console.log('Existing herbs: ' + existingNames.size);

// Filter duplicates
const newUnique = allNew.filter(h => !existingNames.has(h.name));
const duplicates = allNew.filter(h => existingNames.has(h.name));
if (duplicates.length > 0) {
  console.log('Duplicates found: ' + duplicates.map(h => h.name).join(', '));
}
console.log('New unique herbs: ' + newUnique.length);

// Generate output
let output = 'const HERB_DATABASE = [\n';
output += existingMatch[1];
if (newUnique.length > 0) output += ',\n';

function esc(str) {
  return (str || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

let nextId = existingNames.size + 1;
for (const herb of newUnique) {
  output += '  {\n';
  output += '    id: ' + nextId + ',\n';
  output += '    name: "' + esc(herb.name) + '",\n';
  output += '    pinyin: "' + esc(herb.pinyin) + '",\n';
  output += '    latin: "' + esc(herb.latin) + '",\n';
  output += '    category: "' + esc(herb.category) + '",\n';
  output += '    type: "' + esc(herb.type) + '",\n';
  output += '    origin: "' + esc(herb.origin) + '",\n';
  output += '    nature: "' + esc(herb.nature) + '",\n';
  output += '    meridians: "' + esc(herb.meridians) + '",\n';
  output += '    efficacy: "' + esc(herb.efficacy) + '",\n';
  output += '    usage: "' + esc(herb.usage) + '",\n';
  output += '    compatibility: "' + esc(herb.compatibility) + '",\n';
  output += '    contraindications: "' + esc(herb.contraindications) + '",\n';
  output += '    combinations: "' + esc(herb.combinations) + '",\n';
  output += '    diseases: "' + esc(herb.diseases) + '",\n';
  output += '    toxicity: "' + esc(herb.toxicity) + '",\n';
  output += '    processing: "' + esc(herb.processing) + '",\n';
  output += '    storage: "' + esc(herb.storage) + '"\n';
  output += '  }';
  if (nextId < existingNames.size + newUnique.length) output += ',';
  output += '\n';
  nextId++;
}

output += '];\n';

fs.writeFileSync('d:/代码/tcm-herb-system/js/data_new_merged.js', output, 'utf8');
console.log('Total herbs in new file: ' + (existingNames.size + newUnique.length));
console.log('Output written to data_new_merged.js');