import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DATA } from '../app/js/data.js';
import { GRADES, PLAN, evaluate, fill, needs, report } from '../app/js/plan.js';
import { cleanPlan } from '../app/js/store.js';

const cases = JSON.parse(fs.readFileSync(new URL('fixtures/gpa-cases.json', import.meta.url)));

test('이수 계산이 기존 이수학점 점검 사이트와 같다', () => {
  for (const c of cases) {
    const e = evaluate(DATA.years[c.year], c.sel, c.joint), w = c.want;
    assert.deepEqual({ school: e.school, total: e.school + e.extra, missing: e.missing, open: e.open, kme: e.kme, limit: e.limit, over: e.over, by: e.by }, { school: w.school, total: w.total, missing: w.missing, open: w.open, kme: w.kme, limit: w.limit, over: w.over, by: w.by });
    if (w.focus) for (const k of ['general', 'career', 'credits', 'need']) assert.equal(e.focus[k], w.focus[k]);
    const r = report(DATA.years[c.year], e, c.focus, PLAN[c.year]);
    if (w.status === '조정 필요' || w.focus?.status === '미충족') assert.ok(r.errors.length);
    if (w.status === '충족' && w.focus?.status !== '미충족') assert.equal(r.errors.length + r.todo.length, 0);
  }
});

test('택N을 다 채우면 교과 174학점과 필수 이수학점이 채워진다', () => {
  for (const c of cases) {
    const e = evaluate(DATA.years[c.year], c.sel, []);
    if (!e.complete) continue;
    assert.equal(e.school, 174);
    for (const [name, have, min] of needs(e)) assert.ok(have >= min, name);
  }
});

test('입학년도별 편제: 선택 22과목, 신청 학년은 11과목', () => {
  for (const [y, cur] of Object.entries(DATA.years)) {
    const n = (k) => cur.sems[k].groups.reduce((a, g) => a + g.pick, 0);
    assert.equal(['2-1', '2-2', '3-1', '3-2'].reduce((a, k) => a + n(k), 0), 22);
    assert.equal(PLAN[y].target.reduce((a, k) => a + n(k), 0), 11);
  }
});

test('자동 채우기는 택N과 국·영·수 한도를 지키고, 지난 학년 과목을 건드리지 않는다', () => {
  for (const [y, cur] of Object.entries(DATA.years)) for (const p of DATA.programs) {
    const sel = fill(cur, PLAN[y], [p], [], []), e = evaluate(cur, sel, []);
    assert.equal(e.over, 0);
    assert.ok(e.groups.every((g) => g.have <= g.pick));
    if (y === '2026') assert.ok(e.picked.every((x) => x.sem[0] === '3'));
  }
});

test('저장된 값이 깨졌거나 편제표와 맞지 않으면 걸러 낸다', () => {
  assert.equal(cleanPlan(null, DATA).year, '2027');
  const p = cleanPlan({ year: '2025', ids: [1, 'a', 'a'], sel: { 2027: ['물리학', '화학', '생명과학', '지구과학', '세계사', '없는 과목'], 2026: 'x' }, joint: { 2027: [null, { name: 3, area: '없음', cr: 99 }] }, focus: { 2027: 'yes' } }, DATA);
  assert.equal(p.year, '2027');
  assert.deepEqual(p.ids, ['a']);
  assert.equal(p.sel[2027].length, 4);
  assert.deepEqual(p.joint[2027], [{ id: 'saved-0', name: '', area: '', cr: '' }]);
  assert.equal(p.focus[2027], false);
});

test('모든 과목에 편제표의 성적 산출 기준이 붙는다', () => {
  for (const cur of Object.values(DATA.years)) for (const s of Object.values(cur.sems)) for (const n of [...s.fixed.map((x) => x[0]), ...s.groups.flatMap((g) => g.subs.map((x) => x[0]))]) assert.ok(GRADES[DATA.grades[n]], n);
  const g = (n) => DATA.grades[n];
  assert.deepEqual([g('물리학'), g('과학과제 연구'), g('여행지리'), g('융합과학 탐구'), g('스포츠 과학'), g('인간과 심리'), g('융합사고수학'), g('생활과 한문')], ['rank', 'rank', 'level', 'level', 'abc', 'pass', 'rank', 'rank']);
});
