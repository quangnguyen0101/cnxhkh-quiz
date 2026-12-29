#!/usr/bin/env node
/**
 * Sinh assets/data/presets.json từ các câu có source = "HK261".
 * Nhóm theo đề gốc (dựa vào sourceRef), giữ đúng thứ tự câu trong đề.
 *
 * Cách dùng: node scripts/build-presets.mjs
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(resolve(ROOT, 'assets/data/chapters.json'), 'utf8'));

const all = [];
for (const ch of manifest.chapters) {
  if (ch.status !== 'available') continue;
  const file = resolve(ROOT, ch.questionsFile);
  if (!existsSync(file)) continue;
  const q = JSON.parse(readFileSync(file, 'utf8'));
  for (const item of q.questions || []) all.push({ ...item, chapter: ch.id });
}

const DEFS = [
  {
    id: 'hk261-intro',
    match: (q) => q.source === 'HK261' && /giới thiệu môn học/i.test(q.sourceRef || ''),
    title: 'Giới thiệu môn học — HK261',
    description: 'Cấu trúc điểm, hình thức thi, điều kiện dự thi theo đề cương SP1035 (10 câu).',
    chapters: [8],
    durationMin: 12,
  },
  {
    id: 'hk261-c12',
    match: (q) => q.source === 'HK261' && /Chương 1\+2/i.test(q.sourceRef || ''),
    title: 'HK261 · Chương 1 + 2',
    description: 'Đề 20 câu / 25 phút thu thập từ HK261: Nhập môn CNXHKH & Sứ mệnh lịch sử GCCN.',
    chapters: [1, 2],
    durationMin: 25,
  },
  {
    id: 'hk261-c345',
    match: (q) => q.source === 'HK261' && /Chương 3\+4\+5/i.test(q.sourceRef || ''),
    title: 'HK261 · Chương 3 + 4 + 5',
    description: 'Đề 20 câu / 25 phút thu thập từ HK261: CNXH & TKQĐ, Dân chủ – Nhà nước, Cơ cấu XH-GC & liên minh.',
    chapters: [3, 4, 5],
    durationMin: 25,
  },
  {
    id: 'hk261-c67',
    match: (q) => q.source === 'HK261' && /Chương 6\+7/i.test(q.sourceRef || ''),
    title: 'HK261 · Chương 6 + 7',
    description: 'Đề 20 câu / 25 phút thu thập từ HK261: Vấn đề dân tộc – tôn giáo & Vấn đề gia đình.',
    chapters: [6, 7],
    durationMin: 25,
  },
];

function qNum(q) {
  const m = String(q.sourceRef || '').match(/Câu\s+(\d+)/i);
  return m ? Number(m[1]) : 999;
}

const sets = [];
for (const def of DEFS) {
  const qs = all.filter(def.match).sort((a, b) => qNum(a) - qNum(b) || a.id.localeCompare(b.id));
  if (!qs.length) {
    console.warn(`⚠ Bỏ qua ${def.id}: không tìm thấy câu HK261 phù hợp.`);
    continue;
  }
  sets.push({
    id: def.id,
    badge: 'HK261',
    title: def.title,
    description: def.description,
    chapters: def.chapters,
    durationMin: def.durationMin,
    passThreshold: 50,
    qids: qs.map((q) => q.id),
  });
  console.log(`${def.id}: ${qs.length} câu`);
}

const out = {
  updated: new Date().toISOString().slice(0, 10),
  note: 'Bộ đề gốc HK261 — sinh tự động bởi scripts/build-presets.mjs từ các câu có source = HK261.',
  sets,
};
writeFileSync(resolve(ROOT, 'assets/data/presets.json'), JSON.stringify(out, null, 2) + '\n', 'utf8');
console.log(`Đã ghi assets/data/presets.json (${sets.length} bộ đề).`);
