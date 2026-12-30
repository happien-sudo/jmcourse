/** 과목 배정, 이수 점검 계산. 화면과 상관없는 순수 함수만 둔다. */
export const KEM = ['국어', '영어', '수학'];
export const PLAN = {
  2027: { target: ['2-1', '2-2'], other: ['3-1', '3-2'], grade: 2, label: '2028학년도 2학년', otherTitle: '2029학년도 3학년', otherNote: '미리 짜 두면 좋아요', otherWhen: '2029학년도', note: '2027학년도 1학년' },
  2026: { target: ['3-1', '3-2'], other: ['2-1', '2-2'], grade: 3, label: '2028학년도 3학년', otherTitle: '2027학년도 2학년', otherNote: '이미 고른 과목을 표시해 주세요', otherWhen: '2027학년도', note: '2027학년도 2학년' }
};
export const AREAS = ['국어', '수학', '영어', '사회', '과학', '체육', '예술', '기술·가정', '정보', '제2외국어/한문', '교양'];
export const SCI_CAREER = ['역학과 에너지', '전자기와 양자', '물질과 에너지', '화학 반응의 세계', '세포와 물질대사', '생물의 유전', '지구시스템과학', '행성우주과학'];
export const SCI_FUSION = ['과학의 역사와 문화', '기후변화와 환경생태', '융합과학 탐구', '과학과제 연구'];
export const BEFORE = { '역학과 에너지': '물리학', '전자기와 양자': '물리학', '물질과 에너지': '화학', '화학 반응의 세계': '화학', '세포와 물질대사': '생명과학', '생물의 유전': '생명과학', '지구시스템과학': '지구과학', '행성우주과학': '지구과학', '일본어 회화': '일본어', '심화 일본어': '일본어' };
export const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 44032; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
export const flat = (n) => String(n).replace(/\s/g, '');
/** 과목별 성적 산출 기준. 등급 없음 = 석차등급 미산출 */
export const GRADES = { rank: ['5단계/5등급', true], level: ['5단계/등급 없음', false], abc: ['3단계/등급 없음', false], pass: ['이수(P)만 기록', false] };
export const semName = (k) => `${k[0]}학년 ${k[2]}학기`;

// 정명고 이수학점 점검 사이트의 계산식을 그대로 옮긴 부분
export function evaluate(cur, sel, joint) {
  const picked = [], groups = []; let forced = 0;
  const fixed = [...cur.first.map((x) => [...x, '1']), ...Object.entries(cur.sems).flatMap(([k, s]) => s.fixed.map((x) => [...x, k]))];
  for (const [k, s] of Object.entries(cur.sems)) for (const g of s.groups) {
    const mine = g.subs.filter((x) => sel.includes(x[0])), math = g.subs.every((x) => x[2] === '수학');
    if (math) forced += (g.pick - mine.length) * g.cr;
    for (const x of mine) picked.push({ name: x[0], cr: g.cr, area: x[2], kind: x[1], sem: k, group: g.id, math });
    groups.push({ sem: k, id: g.id, pick: g.pick, have: mine.length });
  }
  const done = joint.filter((j) => j.name.trim() && j.area && j.cr);
  const open = joint.filter((j) => !(j.name.trim() && j.area && j.cr) && (j.name.trim() || j.area || j.cr)).length;
  const all = [...fixed.map(([name, cr, area, kind, sem]) => ({ name, cr, area, kind, sem })), ...picked];
  const extra = done.reduce((n, j) => n + Number(j.cr), 0), school = all.reduce((n, x) => n + x.cr, 0);
  const by = Object.fromEntries(AREAS.map((a) => [a, 0]));
  for (const x of all) by[x.area] += x.cr;
  for (const j of done) by[j.area] += Number(j.cr);
  const sum = (as) => as.reduce((n, a) => n + by[a], 0);
  const kme = sum(KEM) + forced, limit = Math.floor((174 + extra) * 0.5 - 6), missing = groups.reduce((n, g) => n + g.pick - g.have, 0);
  const history = all.filter((x) => x.name.startsWith('한국사')).reduce((n, x) => n + x.cr, 0);
  const general = picked.filter((x) => x.sem === '2-1' && x.area === '과학').length;
  const out = { school, extra, by, kme, limit, over: Math.max(0, kme - limit), remaining: Math.max(0, limit - kme), missing, open, groups, picked, done, history,
    career: all.filter((x) => x.kind === '진로').length,
    focus: { general, career: picked.filter((x) => SCI_CAREER.includes(x.name)).length, credits: sum(['과학', '수학', '정보']) + forced, need: Math.ceil((174 + extra) * 45 / 100),
      fusion: picked.filter((x) => SCI_FUSION.includes(x.name) || x.area === '정보').length, math: all.filter((x) => x.area === '수학' && !x.name.startsWith('공통')).length } };
  out.complete = !missing && !open;
  return out;
}

/** 희망 학과의 핵심과목, 권장과목 순으로 빈칸을 채운다. 이미 고른 과목은 건드리지 않는다. */
export function fill(cur, plan, programs, sel, joint) {
  const keys = plan.grade === 2 ? [...plan.target, ...plan.other] : plan.target;
  const groups = keys.flatMap((k) => cur.sems[k].groups), out = [...sel];
  const names = [...programs.flatMap((p) => p[7]), ...programs.flatMap((p) => p[4] ? [] : p[9])];
  for (const n of names) {
    const g = groups.find((x) => x.subs.some((y) => y[0] === n));
    if (!g || out.includes(n)) continue;
    if (g.subs.filter((y) => out.includes(y[0])).length >= g.pick) continue;
    if (evaluate(cur, [...out, n], joint).over > evaluate(cur, out, joint).over) continue;
    out.push(n);
  }
  return out;
}

/** 고칠 점, 더 고를 과목, 확인할 점. go는 고치러 갈 학기 */
export function report(cur, e, focus, plan) {
  const errors = [], todo = [], advice = [], f = e.focus, free = e.picked.filter((x) => KEM.includes(x.area) && !x.math);
  if (e.over) errors.push({ text: `국어·영어·수학이 ${e.kme}학점이에요. ${e.limit}학점까지 들을 수 있으니 ${e.over}학점을 줄여 주세요. 지금 고른 국·영·수 과목: ${[...free, ...e.done.filter((j) => KEM.includes(j.area))].map((x) => x.name.trim()).join(', ')}`, go: (free.filter((x) => plan.target.includes(x.sem)).pop() || free[free.length - 1] || { sem: plan.target[0] }).sem });
  const order = [...plan.target, ...plan.other];
  for (const k of order) for (const g of e.groups) if (g.sem === k && g.have < g.pick) todo.push({ text: `${semName(k)} ${g.id}에서 ${g.pick - g.have}과목을 더 골라 주세요`, go: k });
  if (e.open) todo.push({ text: `공동교육과정 ${e.open}과목의 과목명, 교과(군), 학점을 모두 적어 주세요`, go: plan.target[0] });
  if (focus) {
    const g1 = e.groups.find((g) => g.sem === '2-1' && g.id === '①'), put = (now, text, tab) => (now || e.complete ? errors : todo).push({ text: `과학중점과정: ${text}`, go: tab });
    if (f.general < 4) put(g1 && g1.have >= g1.pick, `2학년 1학기에 물리학, 화학, 생명과학, 지구과학을 모두 골라야 해요. 지금 ${f.general}과목이에요.`, '2-1');
    if (f.career < 6) put(false, `과학 진로 선택 8과목 중 ${6 - f.career}과목을 더 골라야 해요.`, plan.target.includes('3-1') ? '3-1' : '2-2');
    if (f.credits < f.need) put(false, `과학·수학·정보에서 ${f.need - f.credits}학점이 더 필요해요.`, plan.target[0]);
    if (e.complete && f.fusion < 2) advice.push({ text: '과학중점과정은 과학 융합 선택이나 정보 과목을 2과목 이상 듣기를 권장해요.', go: '3-2' });
    if (e.complete && f.math < 4) advice.push({ text: '과학중점과정은 수학 선택과목을 4과목 이상 듣기를 권장해요.', go: '3-1' });
  }
  const need = needs(e);
  if (e.complete) for (const [n, have, min] of need) if (have < min) errors.push({ text: `${n} 교과(군)에서 ${min - have}학점이 더 필요해요.`, go: plan.target[0] });
  if (e.complete && e.career < 3) errors.push({ text: `진로 선택 과목을 ${3 - e.career}과목 더 골라야 해요.`, go: plan.target[0] });
  const names = e.picked.map((x) => x.name);
  for (const x of e.picked) if (BEFORE[x.name] && !names.includes(BEFORE[x.name])) advice.push({ text: `${x.name}보다 먼저 배우는 ${josa(BEFORE[x.name], '을', '를')} 고르지 않았어요. 선생님과 상담해 보세요.`, go: x.sem });
  const have = new Set([...cur.first.map((x) => x[0]), ...Object.values(cur.sems).flatMap((s) => s.fixed.map((x) => x[0])), ...names].map(flat));
  for (const j of e.done) if (have.has(flat(j.name))) advice.push({ text: `공동교육과정 ${josa(j.name.trim(), '은', '는')} 학교에서 듣는 과목과 겹칠 수 있어요.`, go: plan.target[0] });
  return { errors, todo, advice };
}

/** 교과(군)별 필수 이수학점: [이름, 지금, 필요] */
export function needs(e) {
  const b = e.by;
  return [['국어', b['국어'], 8], ['수학', b['수학'], 8], ['영어', b['영어'], 8], ['한국사', e.history, 6], ['사회', b['사회'] - e.history, 8], ['과학', b['과학'], 10], ['체육', b['체육'], 10], ['예술', b['예술'], 10], ['기술·가정/정보/제2외국어/한문/교양', b['기술·가정'] + b['정보'] + b['제2외국어/한문'] + b['교양'], 16]];
}
