import { AREAS } from './plan.js';

const PLAN_KEY = 'jmcourse:v1', STUDENT_KEY = 'jmcourse:student';
const YEARS = ['2027', '2026'];

export const emptyPlan = () => ({ year: '2027', ids: [], sel: { 2027: [], 2026: [] }, joint: { 2027: [], 2026: [] }, focus: { 2027: false, 2026: false } });

const read = (get, key) => { try { return JSON.parse(get().getItem(key)) ?? {}; } catch { return {}; } };
const write = (get, key, value) => { try { get().setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
const text = (v) => (typeof v === 'string' ? v : '');

/** 저장된 값 가운데 지금 편제표에 맞는 것만 살린다. 편제표가 바뀌어도 화면이 깨지지 않는다. */
export function cleanPlan(raw, data) {
  const out = emptyPlan();
  if (!raw || typeof raw !== 'object') return out;
  if (YEARS.includes(raw.year)) out.year = raw.year;
  if (Array.isArray(raw.ids)) out.ids = [...new Set(raw.ids.filter((x) => typeof x === 'string'))].slice(0, 3);
  for (const y of YEARS) {
    const names = Array.isArray(raw.sel?.[y]) ? raw.sel[y] : [];
    for (const s of Object.values(data.years[y].sems)) for (const g of s.groups) out.sel[y].push(...g.subs.map((x) => x[0]).filter((n) => names.includes(n)).slice(0, g.pick));
    if (Array.isArray(raw.joint?.[y])) out.joint[y] = raw.joint[y].filter((j) => j && typeof j === 'object').map((j, i) => ({ id: `saved-${i}`, name: text(j.name), area: AREAS.includes(j.area) ? j.area : '', cr: /^[1-8]$/.test(j.cr) ? String(j.cr) : '' }));
    out.focus[y] = raw.focus?.[y] === true;
  }
  return out;
}

export const loadPlan = (data) => cleanPlan(read(() => localStorage, PLAN_KEY), data);
export const savePlan = ({ year, ids, sel, joint, focus }) => write(() => localStorage, PLAN_KEY, { year, ids, sel, joint, focus });

/** 학번과 이름은 창을 닫으면 지워지는 곳에만 둔다. */
export const loadStudent = () => { const s = read(() => sessionStorage, STUDENT_KEY); return { number: text(s.number), name: text(s.name) }; };
export const saveStudent = (s) => write(() => sessionStorage, STUDENT_KEY, s);
