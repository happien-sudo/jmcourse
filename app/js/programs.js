import { parseCSV } from './csv.js';
import { parseUniversities } from './universities.js';
import { findSubjectsAndAreas, normalizeName, NATIONAL_SUBJECTS } from './match.js';

/** 대학별 핵심·권장과목 구글 시트(웹에 게시한 CSV). mysubject 앱과 같은 시트다. */
export const UNIVERSITY_SHEET = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQ2JhM5RRRSPgzeNH_IpY49lP_cgH_FHHZhoP4UovnAK1f4_Spx7xeSAc8btwIi-ig_yx7fkYb3Cdcg/pub?single=true&output=csv&gid=1370874963';

/**
 * 대학 자료 CSV를 앱에서 쓰는 모양으로 바꾼다.
 * [id, 대학, 학과, 지역·계열, 구분없음(1), 핵심 원문, 권장 원문, 핵심 과목, 핵심 교과, 권장 과목, 권장 교과, 비고]
 */
export function toPrograms(csv, offered) {
  const canon = new Map(offered.map((n) => [normalizeName(n), n])), dict = [...offered, ...NATIONAL_SUBJECTS];
  const find = (t) => { const { subjects, areas } = findSubjectsAndAreas(t, dict); return [[...new Set(subjects.map((s) => canon.get(normalizeName(s)) ?? s))], areas]; };
  return parseUniversities(parseCSV(csv)).map((p) => {
    const core = find(p.core), rec = find(p.recommended);
    return [p.id, p.university, p.program, [p.area, p.college].filter(Boolean).join(', '), p.merged ? 1 : 0, p.core, p.recommended, ...core, ...rec, p.note];
  });
}

export const offeredSubjects = (years) => [...new Set(Object.values(years).flatMap((y) => [...y.first.map((x) => x[0]), ...Object.values(y.sems).flatMap((s) => [...s.fixed.map((x) => x[0]), ...s.groups.flatMap((g) => g.subs.map((x) => x[0]))])]).flatMap((n) => n.split(' ↔ ')))];

/** 시트에서 최신 대학 자료를 받아 온다. 못 받거나 내용이 이상하면 null(앱에 든 자료를 계속 쓴다). */
export async function refreshPrograms(data) {
  try {
    const res = await fetch(UNIVERSITY_SHEET, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) return null;
    const programs = toPrograms(await res.text(), offeredSubjects(data.years));
    return programs.length > data.programs.length * 0.8 ? programs : null;
  } catch { return null; }
}
