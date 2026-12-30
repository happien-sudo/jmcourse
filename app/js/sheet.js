import { html } from './vendor/preact-htm.js';
import { AREAS } from './plan.js';

const BLANK = '____________';
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };

/** 담임 상담에 가져가는 A4 한 장 */
export function sheet(v) {
  const { ev, raw: { e, plan, marks } } = v, show = (list, title) => list.length ? html`<div><h3>${title}</h3><ul>${list.map((x) => html`<li>${x.text}</li>`)}</ul></div>` : null;
  const rows = [['총 이수학점', ev.rTotal, '192학점 이상'], ['교과 이수학점', ev.rSchool, '174학점'], ['국어·영어·수학', ev.rKme, `${ev.limit}학점 이하`], ['선택과목 수', ev.rPick, '22과목'], ['진로 선택', ev.rCareer, '3과목 이상'],
    ...(v.focus ? [['과학중점: 2-1 과학 일반', ev.f0, '4과목'], ['과학중점: 과학 진로', ev.f1, '6과목 이상'], ['과학중점: 과학·수학·정보', ev.f2, `${ev.focusNeed}학점 이상`]] : [])];
  return html`<article class="sheet" aria-hidden="true">
    <header><div><p class="title">선택과목 설계와 이수 점검</p><span>정명고등학교 ${v.year}학년도 입학생</span></div><div class="who"><span>학번 ${v.student.number.trim() || BLANK}</span><span>이름 ${v.student.name.trim() || BLANK}</span><span>출력일 ${today()}</span></div></header>
    <section class="verdict"><strong>${ev.title}</strong>${show(ev.errors, '고칠 점')}${show(ev.todo, '더 고를 과목')}${show(ev.advice, '확인할 점')}</section>
    <section><h2>학기별 과목</h2><table class="terms"><thead><tr>${v.ordered.map((s) => html`<th scope="col">${s.name}<small>${s.when}${plan.target.includes(s.key) ? ' (이번 신청)' : ''}</small></th>`)}</tr></thead>
      <tbody><tr>${v.ordered.map((s) => html`<td><div class="fixed">${s.fixed}</div>${s.picks.map((x) => html`<div class="pick">${x.name}${marks.get(x.name) ? html`<em>${marks.get(x.name)}</em>` : null}<i>${x.grade}</i></div>`)}${s.left ? html`<div class="left">${s.left}과목 비어 있음</div>` : null}</td>`)}</tr></tbody></table>
      ${e.done.length ? html`<p>공동교육과정: ${e.done.map((j) => `${j.name.trim()} (${j.area}, ${j.cr}학점)`).join(', ')}</p>` : null}</section>
    <section class="two"><div><h2>이수 기준</h2><table><tbody>${rows.map(([n, r, need]) => html`<tr><th scope="row">${n}</th><td>${r.have}</td><td>${need}</td><td><b>${r.state}</b></td></tr>`)}</tbody></table></div>
      <div class="hope"><h2>희망 학과</h2>${v.cover.length ? v.cover.map((c) => html`<div><b>${c.name}</b>${c.lines.map((l) => html`<div>${l.count}: ${l.paper ?? l.rest}</div>`)}</div>`) : html`<p>담은 학과가 없습니다.</p>`}</div></section>
    <section><h2>교과(군)별 이수학점</h2><table class="areas"><thead><tr>${AREAS.map((a) => html`<th scope="col">${a}</th>`)}<th scope="col">합계</th></tr></thead><tbody><tr>${AREAS.map((a) => html`<td>${e.by[a]}</td>`)}<td><b>${e.school + e.extra}</b></td></tr></tbody></table></section>
    <section class="memo"><h2>상담 메모</h2></section>
    <div class="sign"><span>학생 확인 ______________</span><span>담임 확인 ______________</span></div>
    <footer><span>과목 선택 점검용이며 졸업 여부는 학교가 최종 확인합니다.</span><span>편제표 기준일 ${v.asOf}</span></footer>
  </article>`;
}

/** 내용이 A4 한 장을 넘으면 글자를 단계적으로 줄인다. */
export function fitSheet(el) {
  el.classList.remove('fit-1', 'fit-2', 'fit-3');
  for (const c of ['fit-1', 'fit-2', 'fit-3']) { if (el.scrollHeight <= el.clientHeight + 1) return; el.classList.add(c); }
}
