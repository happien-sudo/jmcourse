// source/ 의 CSV 두 개로 app/js/data.js 를 만든다.  사용: npm run data
import fs from 'node:fs';
import { parseCSV } from '../app/js/csv.js';
import { areaOf } from '../app/js/match.js';
import { toPrograms, offeredSubjects } from '../app/js/programs.js';

const AS_OF = '2026-12-30'; // 편제표를 시트에서 받은 날
const read = (f) => fs.readFileSync(new URL(`../source/${f}`, import.meta.url), 'utf8');
const [head, ...rows] = parseCSV(read('courses.csv'));
const at = Object.fromEntries(head.map((h, i) => [h, i]));
// 편제표 '성적' 칸의 기준(시트 '성적 처리 기준'). 새 조합이 나오면 만들기를 멈춘다
const GRADE = { 'A~E|5등급': 'rank', 'A~E|미산출': 'level', 'A·B·C|미산출': 'abc', 'P|미산출': 'pass' };
const years = {}, grades = {};
for (const r of rows) {
  const g = (k) => r[at[k]] ?? '';
  if (!['2027', '2026'].includes(g('입학년도'))) continue;
  const name = g('과목명').replace(/\(고시외\)/g, '').trim(), cr = Number(g('학점')), kind = g('과목구분');
  const area = g('교과(군)') === '기술·가정/정보' ? '정보' : g('교과(군)');
  if (!name || !cr) throw new Error(`과목명이나 학점이 비어 있어요: ${r.join(',')}`);
  const grade = GRADE[`${g('성취도')}|${g('석차등급')}`];
  if (!grade || (grades[name] ?? grade) !== grade) throw new Error(`성적 기준을 알 수 없거나 입학년도마다 달라요: ${name}`);
  grades[name] = grade;
  const year = (years[g('입학년도')] ??= { first: [], sems: {} });
  if (g('학년') === '1') { year.first.push([name, cr, area, kind]); continue; }
  const sem = (year.sems[g('학기코드')] ??= { fixed: [], groups: [] });
  if (g('이수구분') === '공통 이수') { sem.fixed.push([name, cr, area, kind]); continue; }
  let group = sem.groups.find((x) => x.id === g('선택군'));
  if (!group) sem.groups.push(group = { id: g('선택군'), pick: Number(g('선택방식').replace('택', '')), cr, subs: [] });
  group.subs.push([name, kind, area]);
}
const offered = offeredSubjects(years);
const programs = toPrograms(read('universities.csv'), offered);
const data = { asOf: AS_OF, years, grades, areaOf: Object.fromEntries(offered.map((n) => [n, areaOf(n)]).filter((x) => x[1])), programs };
fs.writeFileSync(new URL('../app/js/data.js', import.meta.url), `// 자동으로 만든 파일. 고치지 말고 source/ 를 고친 뒤 npm run data\nexport const DATA = ${JSON.stringify(data)};\n`);
console.log(`과목 ${rows.length}줄, 모집단위 ${programs.length}개`);
