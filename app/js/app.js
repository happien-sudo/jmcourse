import { html, render, Component } from './vendor/preact-htm.js';
import { DATA } from './data.js';
import { AREAS, GRADES, KEM, PLAN, flat, semName, evaluate, fill, needs, report } from './plan.js';
import { emptyPlan, loadPlan, savePlan, loadStudent, saveStudent } from './store.js';
import { refreshPrograms } from './programs.js';
import { view } from './view.js';
import { sheet, fitSheet } from './sheet.js';
import { guideDialog } from './guide.js';

const INK = '#17131A', PINK = '#B3205A', WHITE = '#FFFFFF', TINT = '#FBE9F0';
const STEPS = ['start', 'programs', 'choose', 'review'];
const stepFromHash = () => { const h = location.hash.slice(1); return STEPS.includes(h) ? h : 'start'; };

export class App extends Component {
  constructor(p) {
    super(p);
    const saved = loadPlan(p.data);
    this.state = { step: stepFromHash(), query: '', width: 0, note: '', undo: null, saveError: false, programs: p.data.programs, student: loadStudent(), tab: PLAN[saved.year].target[0], ...saved };
    this.root = (el) => { this.el = el; };
  }
  get data() { return this.props.data; }
  componentDidMount() {
    this.measure = () => { const w = this.el ? this.el.clientWidth : 0; if (w && w !== this.state.width) this.setState({ width: w }); };
    this.measure();
    this.ro = new ResizeObserver(this.measure);
    this.ro.observe(this.el);
    addEventListener('hashchange', () => { const step = stepFromHash(); if (step !== this.state.step) this.setState({ step, note: '' }); scrollTo(0, 0); });
    document.fonts?.ready.then(() => this.fit());
    addEventListener('beforeprint', () => this.fit());
    this.fit();
    // 화면을 먼저 보여 주고, 대학 자료 시트가 새로 바뀌었으면 뒤에서 갈아 끼운다
    refreshPrograms(this.data).then((programs) => programs && this.setState({ programs }));
  }
  componentDidUpdate(_, prev) {
    const st = this.state;
    if (['year', 'ids', 'sel', 'joint', 'focus'].some((k) => prev[k] !== st[k])) {
      const saveError = !savePlan(st);
      if (saveError !== st.saveError) this.setState({ saveError });
    }
    if (prev.student !== st.student) saveStudent(st.student);
    this.fit();
  }
  fit() { const sheet = document.querySelector('.sheet'); if (sheet) fitSheet(sheet); }
  cur() { return this.data.years[this.state.year]; }
  programs() { return this.state.ids.map((id) => this.state.programs.find((p) => p[0] === id)).filter(Boolean); }
  parts(p) { return p[4] ? [['반영', p[5], p[7], p[8]]] : [['핵심', p[5], p[7], p[8]], ['권장', p[6], p[9], p[10]]]; }
  setSel(fn, note) { this.setState((s) => ({ note: note ?? '', sel: { ...s.sel, [s.year]: fn(s.sel[s.year]) } })); }
  setJoint(fn) { this.setState((s) => ({ joint: { ...s.joint, [s.year]: fn(s.joint[s.year]) } })); }
  goTab(tab) { this.setState({ tab }); this.go('choose'); }
  go(step) { location.hash = step; }
  /** 지우기 전 상태를 기억해 두고 되돌릴 수 있게 한다 */
  wipe(next) {
    const st = this.state, old = { year: st.year, ids: st.ids, sel: st.sel, joint: st.joint, focus: st.focus, student: st.student, tab: st.tab };
    this.setState({ ...next, note: '', undo: () => this.setState({ ...old, undo: null }) });
    clearTimeout(this.undoTimer);
    this.undoTimer = setTimeout(() => this.setState({ undo: null }), 10000);
  }
  values() {
    const st = this.state, narrow = st.width > 0 && st.width < 760, wide = st.width === 0 || st.width >= 1180;
    const base = {
      root: this.root, year: st.year, narrow, pad: narrow ? '20px' : '48px',
      heroPad: narrow ? '20px 0 28px' : '40px 0 48px', heroSize: narrow ? '36px' : st.width && st.width < 1100 ? '54px' : '72px', titleSize: narrow ? '28px' : '42px',
      navGap: narrow ? '12px' : '22px', navSize: narrow ? '14px' : '16px',
      rowH: narrow ? '50px' : '44px', rowSize: narrow ? '17px' : '15px',
      steps: [['start', '입학년도'], ['programs', '희망 학과'], ['choose', '과목 고르기'], ['review', '이수 점검']].map(([k, n], i) => ({ name: narrow ? n : `${i + 1}. ${n}`, on: st.step === k, weight: st.step === k ? 700 : 400, line: st.step === k ? `inset 0 -3px 0 ${INK}` : 'none', go: () => this.go(k) })),
      isStart: st.step === 'start', isPrograms: st.step === 'programs', isChoose: st.step === 'choose', isReview: st.step === 'review',
      toPrograms: () => this.go('programs'), toChoose: () => this.go('choose'), toReview: () => this.go('review'),
      search: (e) => this.setState({ query: e.target.value }), query: st.query,
      canClear: st.sel[st.year].length > 0, clear: () => this.wipe({ sel: { ...st.sel, [st.year]: [] } }), areas: AREAS, creditList: ['1', '2', '3', '4', '5', '6', '7', '8'], focus: st.focus[st.year], setFocus: (e) => { const v = e.target.checked; this.setState((s) => ({ focus: { ...s.focus, [s.year]: v } })); }, addJoint: () => this.setJoint((a) => [...a, { id: Date.now() + '-' + a.length, name: '', area: '', cr: '' }]),
      years: ['2027', '2026'].map((y) => { const on = st.year === y; return { year: y, on, note: `${PLAN[y].note}, 내년에 ${PLAN[y].grade}학년`, fill: on ? INK : WHITE, line: on ? INK : PINK, pick: () => this.setState({ year: y, tab: PLAN[y].target[0], note: '' }) }; }),
      targetLabel: PLAN[st.year].label, asOf: this.data.asOf, saveError: st.saveError, undo: st.undo, student: st.student,
      setNumber: (e) => this.setState({ student: { ...st.student, number: e.target.value } }), setName: (e) => this.setState({ student: { ...st.student, name: e.target.value } }),
      print: () => { this.fit(); window.print(); }, openGuide: () => document.querySelector('#guide').showModal(),
      resetAll: () => { this.wipe({ ...emptyPlan(), student: { number: '', name: '' }, query: '', tab: '2-1' }); this.go('start'); }
    };
    const plan = PLAN[st.year], cur = this.cur(), sel = st.sel[st.year], ps = this.programs();
    const marks = new Map();
    for (const p of ps) { if (!p[4]) for (const n of p[9]) if (!marks.has(n)) marks.set(n, '권장'); }
    for (const p of ps) if (p[4]) for (const n of p[7]) marks.set(n, '반영');
    for (const p of ps) if (!p[4]) for (const n of p[7]) marks.set(n, '핵심');
    const offered = new Set([...cur.first.map((x) => x[0]), ...Object.values(cur.sems).flatMap((s) => [...s.fixed.map((x) => x[0]), ...s.groups.flatMap((g) => g.subs.map((x) => x[0]))])].flatMap((n) => n.split(' ↔ ')));
    const grade = (n) => { const [text, ranked] = GRADES[this.data.grades[n]]; return { grade: text, gradeWeight: ranked ? 400 : 600, gradeColor: ranked ? '#5E5560' : INK }; };
    const sem = {};
    for (const [key, s] of Object.entries(cur.sems)) {
      let done = 0, total = 0; const chosen = [];
      const groups = s.groups.map((g) => {
        const n = g.subs.filter((x) => sel.includes(x[0])).length, full = n >= g.pick;
        done += n; total += g.pick;
        return { id: g.id, pick: g.pick, size: g.subs.length, names: g.subs.map((x) => x[0]).join(', '), msg: full ? '다 골랐어요' : `${g.subs.length}과목, ${g.pick - n}개 남음`,
          items: g.subs.map(([name, kind]) => {
            const on = sel.includes(name), locked = full && !on, mark = marks.get(name) || '';
            if (on) chosen.push(name);
            return { name, kind, ...grade(name), ...(locked ? { gradeWeight: 400, gradeColor: '#766D78' } : {}), on, locked, mark, markBg: mark === '권장' ? WHITE : PINK, markColor: mark === '권장' ? PINK : WHITE,
              fill: on ? INK : WHITE, line: on ? INK : locked ? '#E7A3BF' : PINK, color: locked ? '#766D78' : INK, weight: on ? 700 : 400,
              pick: () => this.setSel((a) => a.includes(name) ? a.filter((x) => x !== name) : [...a, name]) };
          }) };
      });
      sem[key] = { key, name: semName(key), groups, done, total, left: total - done, chosen, when: plan.target.includes(key) ? '2028학년도' : plan.otherWhen,
        fixedList: s.fixed.map((x) => ({ name: x[0], mark: marks.get(x[0]) || '', ...grade(x[0]) })), picks: chosen.map((name) => ({ name, ...grade(name) })),
        fixed: s.fixed.map((x) => x[0] + (marks.get(x[0]) ? `(${marks.get(x[0])})` : '')).join(', '),
        bars: Array.from({ length: total }, (_, i) => ({ fill: i < done ? INK : WHITE, line: i < done ? INK : PINK })),
        cur: st.tab === key, tabBg: st.tab === key ? TINT : WHITE, tabWeight: st.tab === key ? 700 : 400, open: () => this.setState({ tab: key }) };
    }
    const upper = [...Object.values(cur.sems).flatMap((s) => s.fixed.map((x) => x[0])).filter((n) => !n.includes('↔')), ...sel];
    const taken = new Set([...cur.first.map((x) => x[0]), ...upper]);
    const cover = ps.map((p) => {
      const lines = this.parts(p).flatMap(([label, , names, areas]) => {
        const out = [];
        if (names.length) {
          const miss = names.filter((n) => !taken.has(n)), can = miss.filter((n) => offered.has(n)), no = miss.filter((n) => !offered.has(n));
          const list = (max) => { const cut = (a) => a.length > max ? `${a.slice(0, max).join(', ')} 외 ${a.length - max}과목` : a.join(', '); return miss.length ? [can.length ? `남은 과목: ${cut(can)}` : '', no.length ? `우리 학교에 없음: ${cut(no)}` : ''].filter(Boolean).join('. ') : '모두 담았어요'; };
          out.push({ count: `${label} ${names.length - miss.length}/${names.length}`, rest: list(99), short: list(6), paper: list(12) });
        }
        for (const a of areas) out.push({ count: label, rest: `${a} 교과 ${upper.filter((n) => this.data.areaOf[n] === a).length}과목 들어요` });
        return out;
      });
      return { name: `${p[1]} ${p[2]}`, lines: lines.length ? lines : [{ count: '안내', rest: p[5] || p[6] || '따로 정한 과목이 없어요' }] };
    });
    const e = evaluate(cur, sel, st.joint[st.year]), result = report(cur, e, st.focus[st.year], plan), f = e.focus;
    const linked = (list) => list.map((x) => ({ text: x.text, go: () => this.goTab(x.go) }));
    const rep = { errors: linked(result.errors), todo: linked(result.todo), advice: linked(result.advice) };
    const row = (have, unit, ok, bad) => ({ have: `${have}${unit}`, state: ok ? '충족' : bad || (e.complete ? '부족' : '고르는 중'), color: ok ? INK : PINK });
    const nErr = rep.errors.length, total22 = e.groups.reduce((n, g) => n + g.pick, 0);
    const freeKem = [...e.picked.filter((x) => KEM.includes(x.area) && !x.math).map((x) => x.name), ...e.done.filter((j) => KEM.includes(j.area)).map((j) => j.name.trim())];
    const ev = { kme: e.kme, limit: e.limit, kmeNote: e.over ? `${e.over}학점 넘었어요` : e.remaining >= 3 ? `${Math.floor(e.remaining / 3)}과목 더 고를 수 있어요` : '더 고를 수 없어요',
      slots: [...freeKem.map((name) => ({ name, fill: INK, line: INK, color: WHITE })), ...Array.from({ length: Math.floor(e.remaining / 3) }, () => ({ name: '', fill: WHITE, line: PINK, color: INK }))],
      focusLine: `일반 선택 ${f.general}/4과목, 진로 선택 ${f.career}/6과목, 과학·수학·정보 ${f.credits}/${f.need}학점`, focusNeed: f.need,
      tag: nErr ? '고칠 점 ' + nErr + '개' : e.complete ? '기준 충족' : '고르는 중', tagBg: nErr ? INK : e.complete ? TINT : WHITE, tagColor: nErr ? WHITE : INK, tagLine: nErr ? INK : PINK,
      line: nErr ? (e.over ? `국·영·수를 ${e.over}학점 줄여야 해요` : '과학중점과정 기준을 확인해 주세요') : e.complete ? '과목 선택이 이수 기준에 맞아요' : `3년 전체로는 ${e.missing}과목이 남았어요`,
      title: nErr ? `고칠 점이 ${nErr}개 있어요` : e.complete ? '이수 기준에 모두 맞아요' : e.missing ? `아직 ${e.missing}과목을 더 골라야 해요` : '공동교육과정 입력을 마쳐 주세요',
      ...rep, hasErrors: nErr > 0, hasTodo: rep.todo.length > 0, hasAdvice: rep.advice.length > 0,
      rTotal: row(e.school + e.extra + 18, '학점', e.school + e.extra + 18 >= 192 && !e.missing), rSchool: { ...row(e.school, '학점', e.school >= 174) }, rKme: row(e.kme, '학점', !e.over, '초과'), rPick: row(total22 - e.missing, '과목', !e.missing), rCareer: row(e.career, '과목', e.career >= 3),
      f0: row(f.general, '과목', f.general >= 4), f1: row(f.career, '과목', f.career >= 6), f2: row(f.credits, '학점', f.credits >= f.need), f3: row(f.fusion, '과목', f.fusion >= 2), f4: row(f.math, '과목', f.math >= 4) };
    needs(e).forEach(([, have, min], i) => { ev['a' + i] = row(have, '학점', have >= min); });
    if (e.extra) ev.rSchool.have += ` (공동 ${e.extra} 별도)`;
    const names = new Set([...cur.first.map((x) => x[0]), ...upper].map(flat));
    const joint = st.joint[st.year].map((j) => { const set = (patch) => this.setJoint((a) => a.map((x) => x.id === j.id ? { ...x, ...patch } : x)); return { ...j, setName: (v) => set({ name: v.target.value }), setArea: (v) => set({ area: v.target.value }), setCr: (v) => set({ cr: v.target.value }), drop: () => this.setJoint((a) => a.filter((x) => x.id !== j.id)), hint: j.name.trim() && names.has(flat(j.name)) ? '학교에서 듣는 과목과 겹칠 수 있어요' : !(j.name.trim() && j.area && j.cr) ? '세 칸을 모두 채우면 계산에 넣어요' : '' }; });
    const left = plan.target.reduce((n, x) => n + sem[x].left, 0), total = plan.target.reduce((n, x) => n + sem[x].total, 0);
    const words = st.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const found = words.length ? this.state.programs.filter((p) => { const h = `${p[1]} ${p[2]} ${p[3]}`.toLowerCase(); return words.every((w) => h.includes(w)); }) : [];
    const block = (keys, main) => ({ keys, title: main ? plan.label : plan.otherTitle, note: main ? '' : plan.otherNote, edge: main ? INK : '#E7A3BF', headBg: main ? INK : TINT, headColor: main ? WHITE : INK,
      sems: (narrow ? keys.filter((x) => x === st.tab) : keys).map((x) => sem[x]), cols: narrow ? 1 : 2, basis: wide ? '560px' : '100%', fixedH: narrow ? '0' : '212px' });
    return { ...base,
      targetSems: plan.target.map((x) => ({ ...sem[x], bars: sem[x].bars })), tabs: ['2-1', '2-2', '3-1', '3-2'].map((x) => sem[x]),
      results: found.slice(0, 40).map((p) => { const on = st.ids.includes(p[0]), off = !on && st.ids.length >= 3; return { name: `${p[1]} ${p[2]}`, sub: p[3], on, off, color: off ? '#766D78' : INK, fill: on ? INK : WHITE, line: on ? INK : PINK, toggle: () => this.setState((s) => ({ ids: on ? s.ids.filter((x) => x !== p[0]) : [...s.ids, p[0]] })) }; }),
      resultNote: !words.length ? '대학 이름이나 학과 이름을 입력해 보세요' : !found.length ? '맞는 학과가 없어요. 이름의 앞부분만 입력해 보세요' : found.length > 40 ? `${found.length}개 중 40개를 보여 줘요` : `${found.length}개를 찾았어요`,
      picked: ps.map((p) => ({ name: `${p[1]} ${p[2]}`, note: p[11], parts: this.parts(p).map(([label, text, names]) => ({ label, text: text || '따로 정하지 않았어요', off: names.filter((n) => !offered.has(n)).join(', ') })), drop: () => this.setState((s) => ({ ids: s.ids.filter((x) => x !== p[0]) })) })),
      pickedN: ps.length, noPicked: !ps.length, hasPicked: ps.length > 0, chooseLabel: ps.length ? '과목 고르기' : '학과 없이 과목 고르기',
      headline: left ? `${total}칸 중 ${left}칸 남았어요` : `${total}칸을 모두 채웠어요`,
      autofill: () => { const next = fill(cur, plan, ps, sel, st.joint[st.year]), n = next.length - sel.length; this.setSel(() => next, n ? `${n}과목을 채웠어요. 남은 칸은 직접 골라 주세요.` : '더 채울 핵심·권장과목이 없어요.'); }, fillNote: st.note,
      cover, ev, joint, raw: { e, plan, programs: ps, marks },
      blocks: [block(plan.target, true), block(plan.other, false)].filter((b) => b.sems.length),
      ordered: ['2-1', '2-2', '3-1', '3-2'].map((x) => sem[x])
    };
  }
  render() {
    const v = this.values();
    return html`<div class="screen">${view(v)}</div>${guideDialog(this.state.year)}<div class="paper">${sheet(v)}</div>`;
  }
}

const root = document.getElementById('app');
root.textContent = '';
render(html`<${App} data=${DATA}/>`, root);
