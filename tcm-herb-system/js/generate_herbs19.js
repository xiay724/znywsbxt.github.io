const fs = require('fs');

function genHerb(data) {
  const [name, pinyin, latin, category, type, origin, nature, meridians, efficacy, usage, compatibility, contraindications, combinations, diseases, toxicity, processing, storage] = data;
  return {name, pinyin, latin, category, type, origin, nature, meridians, efficacy, usage, compatibility, contraindications, combinations, diseases, toxicity, processing: processing || '除去杂质，洗净，切段，干燥。', storage: storage || '置通风干燥处'};
}

const NEW_HERBS = [
  genHerb(['倒扣草', 'Dao Kou Cao', 'Achyranthes aspera', '全草类', '植物药', '为苋科植物倒扣草的干燥全草。分布于华南、西南、华东。', '苦，酸，平', '肝、肺、膀胱', '清热解表，利水通淋，活血散瘀。用于感冒发热，咽喉肿痛，淋浊，跌打损伤。', '内服：煎汤，15-30g。外用：适量，捣敷。', '孕妇慎用。', '', '', '感冒发热、咽喉肿痛、淋浊', '无毒', '除去杂质，洗净，切段，干燥。', '置通风干燥处。']),
  genHerb(['水翁花', 'Shui Weng Hua', 'Cleistocalyx operculatus', '花类', '植物药', '为桃金娘科植物水翁的干燥花蕾。分布于华南。', '甘，寒', '肺、胃', '清热解毒，祛暑生津，消滞利湿。用于暑热感冒，食滞不化，脘腹胀满。', '内服：煎汤，15-30g。', '脾胃虚寒者慎用。', '', '', '暑热感冒、食滞不化', '无毒', '夏季花蕾未开放时采收，晒干。', '置通风干燥处。']),
  genHerb(['了哥王根', 'Liao Ge Wang Gen', 'Wikstroemia indica', '根及根茎类', '植物药', '为瑞香科植物了哥王的干燥根。分布于华南、西南。', '苦，辛，寒；有毒', '肺、肝', '清热解毒，消肿散瘀。用于疔疮肿毒，瘰疬，跌打损伤，风湿痹痛。', '内服：煎汤，3-9g（久煎）。外用：适量，捣敷。', '孕妇禁服。体虚者慎用。本品有毒，内服需久煎。', '', '', '疔疮肿毒、瘰疬、跌打损伤', '有毒', '除去杂质，洗净，切片，干燥。', '置通风干燥处。']),
  genHerb(['水杨梅', 'Shui Yang Mei', 'Adina rubella', '全草类', '植物药', '为茜草科植物水杨梅的干燥全草。分布于华东、华南、西南。', '微苦，凉', '大肠、膀胱', '清热解毒，利湿止痢。用于痢疾，肠炎，泄泻，湿疹，痈肿疮毒。', '内服：煎汤，15-30g。外用：适量，煎水洗。', '脾胃虚寒者慎用。', '', '', '痢疾、肠炎、泄泻、湿疹', '无毒', '除去杂质，洗净，切段，干燥。', '置通风干燥处。']),
  genHerb(['红药子', 'Hong Yao Zi', 'Rodgersia aesculifolia', '根及根茎类', '植物药', '为虎耳草科植物鬼灯檠的干燥根茎。分布于西北、西南。', '苦，涩，平', '肝、大肠', '清热解毒，凉血止血，收敛止泻。用于痢疾，吐血，便血，崩漏，带下。', '内服：煎汤，9-15g。外用：适量，研末调敷。', '脾胃虚寒者慎用。', '', '', '痢疾、吐血、便血、崩漏', '无毒', '除去杂质，洗净，切片，干燥。', '置通风干燥处。']),
  genHerb(['豆豉姜', 'Dou Chi Jiang', 'Litsea cubeba', '果实及种子类', '植物药', '为樟科植物山鸡椒的干燥成熟果实。分布于长江流域及以南。', '辛，温', '脾、胃', '温中散寒，行气止痛。用于胃寒腹痛，呕吐泄泻，风寒感冒。', '内服：煎汤，3-9g。', '阴虚火旺者慎用。', '', '', '胃寒腹痛、呕吐泄泻', '无毒', '除去杂质，晒干。', '置通风干燥处。']),
  genHerb(['红葱头', 'Hong Cong Tou', 'Eleutherine bulbosa', '根及根茎类', '植物药', '为鸢尾科植物红葱的干燥鳞茎。分布于华南。', '辛，温', '肝、胃', '活血散瘀，消肿止痛。用于跌打损伤，瘀血肿痛，风湿痹痛。', '内服：煎汤，9-15g。外用：适量，捣敷。', '孕妇慎用。', '', '', '跌打损伤、瘀血肿痛', '无毒', '除去杂质，洗净，切片，干燥。', '置通风干燥处。']),
  genHerb(['地胆头', 'Di Dan Tou', 'Elephantopus scaber', '全草类', '植物药', '为菊科植物地胆草的干燥全草。分布于华南、西南。', '苦，寒', '肺、肝', '清热解毒，凉血利尿。用于感冒发热，咽喉肿痛，水肿，淋浊。', '内服：煎汤，15-30g。外用：适量，捣敷。', '脾胃虚寒者慎用。', '', '', '感冒发热、咽喉肿痛、水肿', '无毒', '除去杂质，洗净，切段，干燥。', '置通风干燥处。']),
  genHerb(['雾水葛', 'Wu Shui Ge', 'Pouzolzia zeylanica', '全草类', '植物药', '为荨麻科植物雾水葛的干燥全草。分布于华南、西南。', '甘，淡，凉', '肺、膀胱', '清热利湿，解毒消肿。用于湿热泄泻，淋浊，痈疮肿毒，湿疹。', '内服：煎汤，15-30g。外用：适量，捣敷或煎水洗。', '脾胃虚寒者慎用。', '', '', '泄泻、淋浊、痈疮肿毒', '无毒', '除去杂质，洗净，切段，干燥。', '置通风干燥处。']),
  genHerb(['裸花紫珠', 'Luo Hua Zi Zhu', 'Callicarpa nudiflora', '叶类', '植物药', '为马鞭草科植物裸花紫珠的干燥叶。分布于华南。', '苦，微辛，平', '肺、肝', '收敛止血，清热解毒，散瘀消肿。用于吐血，咳血，便血，外伤出血，痈肿疮毒。', '内服：煎汤，9-15g。外用：适量，研末敷。', '孕妇慎用。', '', '', '吐血、咳血、便血、外伤出血', '无毒', '除去杂质，洗净，干燥。', '置通风干燥处。']),
];

const fs2 = fs;
const jsonData = JSON.stringify(NEW_HERBS, null, 2);
fs2.writeFileSync('d:/代码/tcm-herb-system/js/generate_herbs19.json', jsonData, 'utf8');
console.log('Generated ' + NEW_HERBS.length + ' herbs to generate_herbs19.json');