import { html } from './vendor/preact-htm.js';

/** 화면. 값과 동작은 모두 app.js의 values()가 만들어 v로 넘긴다. */
export const view = (v) => html`<div ref=${v.root} style="min-height: 720px; box-sizing: border-box; background: #FFFFFF; color: #17131A; font-family: 'IBM Plex Sans KR', sans-serif; word-break: keep-all; overflow-wrap: anywhere; line-height: 1.6; padding: 0 ${v.pad} 48px">
<header class="top" style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 4px 32px; padding: 16px 0">
<div style="font-size: 18px; font-weight: 700">선택과목 설계 <span style="font-weight: 400; color: #5E5560; margin-left: 8px">정명고등학교</span></div>
<nav aria-label="진행 단계" style="display: flex; flex-wrap: wrap; gap: 0 ${v.navGap}">
${(v.steps ?? []).map((t) => html`
<button type="button" onClick=${t.go} aria-pressed=${t.on} style="font: inherit; font-size: ${v.navSize}; min-height: 44px; padding: 0; border: 0; background: none; color: #17131A; cursor: pointer; font-weight: ${t.weight}; box-shadow: ${t.line}">${t.name}</button>
`)}
<button type="button" onClick=${v.openGuide} style="font: inherit; font-size: ${v.navSize}; min-height: 44px; padding: 0; border: 0; background: none; color: #17131A; text-decoration: underline; text-underline-offset: 5px; cursor: pointer">안내</button></nav>
</header>
${v.saveError ? html`<p role="status" style="margin: 0; padding: 12px 16px; background: #FBE9F0; font-size: 16px">이 기기에 저장할 수 없어요. 창을 닫으면 고른 과목이 사라지니 결과지를 먼저 출력하세요.</p>` : null}
${v.undo ? html`<div role="status" class="undo"><span>모두 지웠어요.</span><button type="button" onClick=${v.undo}>되돌리기</button></div>` : null}

${v.isStart ? html`
<main>
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 20px 64px; padding: ${v.heroPad}">
<h1 style="margin: 0; flex: 1 1 320px; max-width: 800px; font-size: ${v.heroSize}; line-height: 1.18; letter-spacing: -0.045em; font-weight: 700">2028학년도 선택과목을<br/>미리 마킹해 보세요</h1>
<p style="margin: 0; flex: 0 1 400px; font-size: 18px; line-height: 1.7">대학이 발표한 핵심과목과 권장과목을 보면서, 우리 학교 편제표대로 과목을 고르고, 졸업 이수 기준에 맞는지 바로 점검해요.</p>
</div>
<div style="display: flex; flex-wrap: wrap; border: 2px solid #B3205A">
<section style="flex: 1 1 340px; box-sizing: border-box; padding: 28px; display: flex; flex-direction: column; gap: 20px">
<h2 style="margin: 0; font-size: 22px; line-height: 1.4; font-weight: 700">입학한 해를 골라 주세요</h2>
<div>
${(v.years ?? []).map((y) => html`
<button type="button" onClick=${y.pick} aria-pressed=${y.on} style="font: inherit; color: #17131A; width: 100%; display: flex; align-items: center; gap: 18px; min-height: 100px; padding: 0; background: none; border: 0; border-top: 1px solid #E7A3BF; text-align: left; cursor: pointer">
<span aria-hidden="true" style="box-sizing: border-box; width: 22px; height: 38px; border-radius: 11px; border: 2px solid ${y.line}; background: ${y.fill}; flex: none"></span>
<span><span style="display: block; font-size: 24px; font-weight: 700; letter-spacing: -0.02em">${y.year}년 입학</span><span style="display: block; font-size: 16px">${y.note}</span></span>
</button>
`)}
</div>
<button type="button" onClick=${v.toPrograms} style="font: inherit; margin-top: auto; min-height: 60px; border: 0; background: #17131A; color: #FFFFFF; font-size: 18px; font-weight: 600; cursor: pointer">${v.year}년 입학생으로 시작하기</button>
</section>
<section style="flex: 999 1 300px; min-width: 0; background: #FBE9F0; padding: 28px; box-sizing: border-box">
<h2 style="margin: 0 0 20px; font-size: 20px; line-height: 1.5; font-weight: 700">${v.targetLabel}에 고를 과목</h2>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 28px 40px">
${(v.targetSems ?? []).map((s) => html`
<div>
<div aria-hidden="true" style="display: flex; gap: 7px; margin-bottom: 12px">${(s.bars ?? []).map((b) => html`<span style="box-sizing: border-box; width: 10px; height: 28px; border: 1.5px solid ${b.line}; background: ${b.fill}"></span>`)}</div>
<h3 style="margin: 0 0 4px; font-size: 20px; font-weight: 700">${s.name}, ${s.total}과목</h3>
${(s.groups ?? []).map((g) => html`
<div style="border-top: 1px solid #E7A3BF; padding: 10px 0"><div style="font-size: 16px; font-weight: 600">${g.id} ${g.size}과목 중 ${g.pick}개</div><div style="font-size: 15px; line-height: 1.65">${g.names}</div></div>
`)}
</div>
`)}
</div>
</section>
</div>
</main>
` : null}

${v.isPrograms ? html`
<main>
<div style="padding: 28px 0 32px">
<h1 style="margin: 0 0 8px; font-size: ${v.titleSize}; line-height: 1.25; letter-spacing: -0.035em; font-weight: 700">희망 대학·학과를 담아 주세요</h1>
<p style="margin: 0; font-size: 17px">3개까지 담을 수 있어요. 핵심과목과 권장과목이 다음 단계에서 과목 옆에 표시돼요.</p>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 32px 48px; align-items: flex-start">
<section style="flex: 1 1 320px; min-width: 0">
<label for="q" style="display: block; font-size: 16px; font-weight: 600; margin-bottom: 8px">대학·학과 찾기</label>
<input id="q" type="search" autocomplete="off" value=${v.query} onInput=${v.search} placeholder="예: 경희대 화학" style="font: inherit; font-size: 18px; width: 100%; box-sizing: border-box; height: 56px; padding: 0 16px; border: 2px solid #17131A; border-radius: 0; background: #FFFFFF; color: #17131A"/>
<div aria-live="polite" style="font-size: 15px; padding: 12px 0">${v.resultNote}</div>
<div style="max-height: 480px; overflow-y: auto; border-top: 1px solid #E7A3BF">
${(v.results ?? []).map((r) => html`
<button type="button" onClick=${r.toggle} disabled=${r.off} aria-pressed=${r.on} style="font: inherit; color: ${r.color}; width: 100%; display: flex; align-items: center; gap: 14px; min-height: 60px; padding: 6px 10px; background: none; border: 0; border-bottom: 1px solid #F3CEDD; text-align: left; cursor: pointer">
<span aria-hidden="true" style="box-sizing: border-box; width: 16px; height: 28px; border-radius: 8px; border: 1.5px solid ${r.line}; background: ${r.fill}; flex: none"></span>
<span style="min-width: 0"><span style="display: block; font-size: 17px; font-weight: 600; line-height: 1.4">${r.name}</span><span style="display: block; font-size: 14px; color: #5E5560">${r.sub}</span></span>
</button>
`)}
</div>
</section>
<section style="flex: 1.3 1 320px; min-width: 0">
<h2 style="margin: 0 0 12px; font-size: 18px; font-weight: 700">담은 학과 ${v.pickedN}/3</h2>
${v.noPicked ? html`<p style="margin: 0; background: #FBE9F0; padding: 24px; font-size: 16px">학과를 찾아 누르면 여기에 담겨요. 진로를 아직 못 정했다면 학과 없이 넘어가도 돼요.</p>` : null}
${(v.picked ?? []).map((p) => html`
<article style="border: 2px solid #B3205A; padding: 20px 24px; margin-bottom: 16px">
<div style="display: flex; justify-content: space-between; align-items: center; gap: 16px"><h3 style="margin: 0; font-size: 22px; line-height: 1.35; font-weight: 700">${p.name}</h3><button type="button" onClick=${p.drop} style="font: inherit; font-size: 16px; min-width: 44px; min-height: 44px; border: 0; background: none; color: #17131A; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; flex: none">빼기</button></div>
${(p.parts ?? []).map((q) => html`
<div style="border-top: 1px solid #E7A3BF; padding: 12px 0; margin-top: 8px"><div style="font-size: 16px; font-weight: 700; color: #B3205A">${q.label}과목</div><div style="font-size: 16px; white-space: pre-line">${q.text}</div>${q.off ? html`<div style="font-size: 15px; color: #5E5560; margin-top: 4px">우리 학교에 없는 과목: ${q.off}</div>` : null}</div>
`)}
${p.note ? html`<div style="border-top: 1px solid #E7A3BF; padding-top: 12px; font-size: 15px; white-space: pre-line"><span style="font-weight: 600">비고</span> ${p.note}</div>` : null}
</article>
`)}
<button type="button" onClick=${v.toChoose} style="font: inherit; margin-top: 8px; width: 100%; min-height: 60px; border: 0; background: #17131A; color: #FFFFFF; font-size: 19px; font-weight: 600; cursor: pointer">${v.chooseLabel}</button>
</section>
</div>
</main>
` : null}

${v.isChoose ? html`
<main>
<div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 24px 56px; padding: 24px 0 28px">
<div style="flex: 1 1 320px; max-width: 540px">
<h1 style="margin: 0 0 8px; font-size: ${v.titleSize}; line-height: 1.25; letter-spacing: -0.035em; font-weight: 700">${v.headline}</h1>
<p style="margin: 0 0 18px; font-size: 17px">${v.year}년 입학생이 ${v.targetLabel}에 들을 과목이에요. 바꾸려면 검은 칸을 다시 눌러 빼세요.</p>
<div style="display: flex; flex-wrap: wrap; gap: 10px">${v.hasPicked ? html`<button type="button" onClick=${v.autofill} style="font: inherit; min-height: 52px; padding: 0 22px; border: 2px solid #17131A; background: #FFFFFF; color: #17131A; font-size: 17px; font-weight: 600; cursor: pointer">핵심·권장과목부터 채우기</button>` : null}<button type="button" class="clear" disabled=${!v.canClear} onClick=${v.clear}>마킹 모두 지우기</button></div>
<div aria-live="polite" style="font-size: 15px; margin-top: 8px">${v.fillNote}</div>
</div>
<div style="flex: 1 1 320px; max-width: 720px; font-size: 16px; line-height: 1.55">
${(v.cover ?? []).map((c) => html`
<div style="border-top: 1px solid #E7A3BF; padding: 12px 0"><div style="font-weight: 700">${c.name}</div>
${(c.lines ?? []).map((l) => html`<div style="display: flex; gap: 14px"><span style="flex: none; min-width: 86px; font-weight: 600">${l.count}</span><span>${l.short ?? l.rest}</span></div>`)}</div>
`)}
<div style="border-top: 1px solid #E7A3BF; padding: 12px 0"><div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 16px"><span style="font-weight: 700">국어·영어·수학 ${v.ev.kme}/${v.ev.limit}학점</span><span>${v.ev.kmeNote}</span></div>
<div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px">${(v.ev.slots ?? []).map((b) => html`<span style="box-sizing: border-box; flex: 1 1 84px; min-height: 34px; padding: 5px 8px; font-size: 14px; line-height: 1.5; border: 1.5px solid ${b.line}; background: ${b.fill}; color: ${b.color}">${b.name}</span>`)}</div></div>
<div style="border-top: 1px solid #E7A3BF; border-bottom: 1px solid #E7A3BF; padding: 4px 0"><label style="display: flex; align-items: center; gap: 12px; min-height: 44px; font-weight: 600; cursor: pointer"><input type="checkbox" checked=${v.focus} onChange=${v.setFocus} style="width: 22px; height: 22px; margin: 0; accent-color: #17131A"/>과학중점과정을 희망해요</label>${v.focus ? html`<div style="padding: 0 0 10px 34px">${v.ev.focusLine}</div>` : null}</div>
</div>
</div>
<dl class="grades"><div><dt>5단계/5등급</dt><dd>성취도 A~E와 석차등급 1~5등급</dd></div><div><dt>5단계/등급 없음</dt><dd>성취도 A~E만</dd></div><div><dt>3단계/등급 없음</dt><dd>성취도 A~C만</dd></div><div><dt>이수(P)만 기록</dt><dd>성취도와 등급 없이 이수 여부만</dd></div></dl>
${v.narrow ? html`
<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 2px; background: #B3205A; border: 2px solid #B3205A; margin-bottom: 16px">
${(v.tabs ?? []).map((s) => html`
<button type="button" onClick=${s.open} aria-pressed=${s.cur} style="font: inherit; color: #17131A; min-height: 72px; padding: 8px 2px; border: 0; background: ${s.tabBg}; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 7px"><span style="font-size: 15px; font-weight: ${s.tabWeight}">${s.key}</span><span aria-hidden="true" style="display: flex; gap: 3px">${(s.bars ?? []).map((b) => html`<span style="box-sizing: border-box; width: 6px; height: 17px; border: 1px solid ${b.line}; background: ${b.fill}"></span>`)}</span></button>
`)}
</div>
` : null}
<div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start">
${(v.blocks ?? []).map((k) => html`
<div style="flex: 1 1 ${k.basis}; min-width: 0; border: 2px solid ${k.edge}; background: ${k.edge}">
<div style="background: ${k.headBg}; color: ${k.headColor}; padding: 10px 18px; font-size: 17px; line-height: 1.5"><h2 style="display: inline; margin: 0; font-size: 17px; font-weight: 700">${k.title}</h2><span style="margin-left: 12px; font-size: 15px">${k.note}</span></div>
<div style="display: grid; grid-template-columns: repeat(${k.cols}, minmax(0, 1fr)); gap: 2px">
${(k.sems ?? []).map((s) => html`
<section style="background: #FFFFFF; padding: 18px 16px 22px; min-width: 0">
<div aria-hidden="true" style="display: flex; gap: 7px; margin-bottom: 12px">${(s.bars ?? []).map((b) => html`<span style="box-sizing: border-box; width: 10px; height: 28px; border: 1.5px solid ${b.line}; background: ${b.fill}"></span>`)}</div>
<div style="display: flex; justify-content: space-between; align-items: baseline"><h3 style="margin: 0; font-size: 21px; line-height: 1.4; font-weight: 700; letter-spacing: -0.02em">${s.name}</h3><span style="font-size: 16px; font-weight: 600">${s.done}/${s.total}</span></div>
<div style="margin-top: 8px; font-size: 14px; line-height: 1.45; min-height: ${k.fixedH}"><div style="font-weight: 600; margin-bottom: 2px">모두 듣는 과목</div>
${s.fixedList.map((x) => html`<div style="display: flex; justify-content: space-between; gap: 10px; padding: 3px 0"><span>${x.name}${x.mark ? html` <b style="color: #B3205A; font-weight: 600">${x.mark}</b>` : null}</span><span style="flex: none; font-size: 13px; font-weight: ${x.gradeWeight}; color: ${x.gradeColor}">${x.grade}</span></div>`)}</div>
${(s.groups ?? []).map((g) => html`
<div style="margin-top: 16px">
<div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; background: #FBE9F0; padding: 7px 10px; font-size: 15px"><h4 style="margin: 0; font-size: 15px; font-weight: 700">${g.id} 택${g.pick}</h4><span style="font-weight: 500">${g.msg}</span></div>
${(g.items ?? []).map((i) => html`
<button type="button" onClick=${i.pick} disabled=${i.locked} aria-pressed=${i.on} style="font: inherit; width: 100%; display: flex; align-items: center; gap: 10px; min-height: ${v.rowH}; padding: 4px 8px; background: none; border: 0; border-bottom: 1px solid #F3CEDD; text-align: left; font-size: ${v.rowSize}; line-height: 1.3; cursor: pointer; color: ${i.color}; font-weight: ${i.weight}">
<span aria-hidden="true" style="box-sizing: border-box; width: 14px; height: 24px; border-radius: 7px; border: 1.5px solid ${i.line}; background: ${i.fill}; flex: none"></span>
<span style="flex: 1; min-width: 0">${i.name}<span style="display: block; font-size: 13px; font-weight: 400; color: #5E5560">${i.kind}, <span style="font-weight: ${i.gradeWeight}; color: ${i.gradeColor}">${i.grade}</span></span></span>
${i.mark ? html`<span style="background: ${i.markBg}; color: ${i.markColor}; box-shadow: inset 0 0 0 1.5px #B3205A; font-size: 13px; font-weight: 600; padding: 2px 6px; flex: none">${i.mark}</span>` : null}
</button>
`)}
</div>
`)}
</section>
`)}
</div>
</div>
`)}
</div>
<section style="margin-top: 32px; border-top: 2px solid #B3205A; padding-top: 18px">
<div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px 24px"><div style="flex: 1 1 320px"><h2 style="margin: 0; font-size: 20px; font-weight: 700">공동교육과정</h2><p style="margin: 0; font-size: 16px">학교 밖에서 더 듣는 과목이 있으면 적어 주세요. 총 이수학점과 국·영·수 한도에 함께 계산돼요.</p></div><button type="button" onClick=${v.addJoint} style="font: inherit; min-height: 48px; padding: 0 22px; border: 2px solid #17131A; background: #FFFFFF; color: #17131A; font-size: 16px; font-weight: 600; cursor: pointer">과목 추가</button></div>
${(v.joint ?? []).map((j) => html`
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px; padding: 14px 0; border-bottom: 1px solid #F3CEDD; font-size: 15px">
<label style="flex: 2 1 220px">과목명<input type="text" value=${j.name} onInput=${j.setName} maxlength="40" style="font: inherit; font-size: 16px; display: block; width: 100%; box-sizing: border-box; height: 48px; padding: 0 12px; border: 1.5px solid #17131A; border-radius: 0; background: #FFFFFF; color: #17131A"/></label>
<label style="flex: 1 1 150px">교과(군)<select value=${j.area} onChange=${j.setArea} style="font: inherit; font-size: 16px; display: block; width: 100%; height: 48px; padding: 0 8px; border: 1.5px solid #17131A; border-radius: 0; background: #FFFFFF; color: #17131A"><option value="">선택</option>${(v.areas ?? []).map((o) => html`<option value=${o}>${o}</option>`)}</select></label>
<label style="flex: 0 1 110px">학점<select value=${j.cr} onChange=${j.setCr} style="font: inherit; font-size: 16px; display: block; width: 100%; height: 48px; padding: 0 8px; border: 1.5px solid #17131A; border-radius: 0; background: #FFFFFF; color: #17131A"><option value="">선택</option>${(v.creditList ?? []).map((o) => html`<option value=${o}>${o}학점</option>`)}</select></label>
<button type="button" onClick=${j.drop} style="font: inherit; min-width: 48px; min-height: 48px; border: 0; background: none; color: #17131A; font-size: 16px; text-decoration: underline; text-underline-offset: 4px; cursor: pointer">지우기</button>
${j.hint ? html`<div style="flex: 1 1 100%">${j.hint}</div>` : null}
</div>
`)}
</section>
<div style="margin: 20px 0"><button type="button" class="clear" disabled=${!v.canClear} onClick=${v.clear}>마킹 모두 지우기</button></div>
<div style="position: sticky; bottom: 0; z-index: 2; background: #FFFFFF; border-top: 2px solid #17131A; padding: 12px 0; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px 24px">
<div aria-live="polite" style="flex: 1 1 220px; font-size: 17px; line-height: 1.45"><span style="display: inline-block; font-size: 15px; font-weight: 600; padding: 2px 9px; margin-right: 10px; background: ${v.ev.tagBg}; color: ${v.ev.tagColor}; box-shadow: inset 0 0 0 1.5px ${v.ev.tagLine}">${v.ev.tag}</span>${v.ev.line}</div>
<button type="button" onClick=${v.toReview} style="font: inherit; flex: 0 1 auto; min-height: 54px; padding: 0 32px; border: 0; background: #17131A; color: #FFFFFF; font-size: 18px; font-weight: 600; cursor: pointer">이수 점검 보기</button>
</div>
</main>
` : null}

${v.isReview ? html`
<main>
<div style="padding: 24px 0 28px"><h1 style="margin: 0 0 8px; font-size: ${v.titleSize}; line-height: 1.25; letter-spacing: -0.035em; font-weight: 700">${v.ev.title}</h1><p style="margin: 0; font-size: 17px">${v.year}년 입학생 편제표로 1학년부터 3학년까지 계산했어요.</p></div>
${v.ev.hasErrors ? html`<section style="margin-bottom: 28px"><h2 style="margin: 0 0 6px; font-size: 20px; font-weight: 700">고칠 점</h2>
${(v.ev.errors ?? []).map((x) => html`<div style="display: flex; justify-content: space-between; align-items: center; gap: 16px; min-height: 52px; padding: 6px 0; border-top: 1px solid #E7A3BF; font-size: 17px; line-height: 1.5"><span>${x.text}</span>${x.go ? html`<button type="button" onClick=${x.go} style="font: inherit; flex: none; min-height: 44px; padding: 0 16px; border: 1.5px solid #17131A; background: #FFFFFF; color: #17131A; font-size: 15px; font-weight: 600; cursor: pointer">고치러 가기</button>` : null}</div>`)}</section>` : null}
${v.ev.hasTodo ? html`<section style="margin-bottom: 28px"><h2 style="margin: 0 0 6px; font-size: 20px; font-weight: 700">더 고를 과목</h2>
${(v.ev.todo ?? []).map((x) => html`<div style="display: flex; justify-content: space-between; align-items: center; gap: 16px; min-height: 52px; padding: 6px 0; border-top: 1px solid #E7A3BF; font-size: 17px; line-height: 1.5"><span>${x.text}</span>${x.go ? html`<button type="button" onClick=${x.go} style="font: inherit; flex: none; min-height: 44px; padding: 0 16px; border: 1.5px solid #17131A; background: #FFFFFF; color: #17131A; font-size: 15px; font-weight: 600; cursor: pointer">고르러 가기</button>` : null}</div>`)}</section>` : null}
${v.ev.hasAdvice ? html`<section style="margin-bottom: 28px"><h2 style="margin: 0 0 6px; font-size: 20px; font-weight: 700">한 번 더 확인하세요</h2>
${(v.ev.advice ?? []).map((x) => html`<div style="display: flex; justify-content: space-between; align-items: center; gap: 16px; min-height: 52px; padding: 6px 0; border-top: 1px solid #E7A3BF; font-size: 17px; line-height: 1.5"><span>${x.text}</span>${x.go ? html`<button type="button" onClick=${x.go} style="font: inherit; flex: none; min-height: 44px; padding: 0 16px; border: 1.5px solid #17131A; background: #FFFFFF; color: #17131A; font-size: 15px; font-weight: 600; cursor: pointer">과목 보기</button>` : null}</div>`)}</section>` : null}
<div style="display: flex; flex-wrap: wrap; gap: 32px 56px; align-items: flex-start; border-top: 2px solid #B3205A; padding: 24px 0">
<section style="flex: 1 1 340px; min-width: 0">
<h2 style="margin: 0 0 6px; font-size: 20px; font-weight: 700">졸업 이수 기준</h2>
<table class="t" style="width: 100%; font-size: 16px; line-height: 1.5"><thead><tr><th scope="col" style="text-align: left; font-weight: 600; font-size: 15px; padding: 10px 8px 10px 0; border-bottom: 2px solid #17131A; width: 34%">기준</th><th scope="col" style="text-align: left; font-weight: 600; font-size: 15px; padding: 10px 8px 10px 0; border-bottom: 2px solid #17131A; width: 22%">지금</th><th scope="col" style="text-align: left; font-weight: 600; font-size: 15px; padding: 10px 8px 10px 0; border-bottom: 2px solid #17131A; width: 24%">필요</th><th scope="col" style="text-align: left; font-weight: 600; font-size: 15px; padding: 10px 8px 10px 0; border-bottom: 2px solid #17131A; width: 20%">결과</th></tr></thead><tbody>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">총 이수학점</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.rTotal.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">192학점 이상</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.rTotal.color}">${v.ev.rTotal.state}</span></td></tr>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">교과 이수학점</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.rSchool.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">174학점</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.rSchool.color}">${v.ev.rSchool.state}</span></td></tr>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">국어·영어·수학 합계</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.rKme.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.limit}학점 이하</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.rKme.color}">${v.ev.rKme.state}</span></td></tr>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">선택과목 수</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.rPick.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">22과목</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.rPick.color}">${v.ev.rPick.state}</span></td></tr>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">진로 선택</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.rCareer.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">3과목 이상</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.rCareer.color}">${v.ev.rCareer.state}</span></td></tr>
</tbody></table>
${v.focus ? html`<div style="margin-top: 32px">
<h2 style="margin: 0 0 6px; font-size: 20px; font-weight: 700">과학중점과정</h2>
<table class="t" style="width: 100%; font-size: 16px; line-height: 1.5"><thead><tr><th scope="col" style="text-align: left; font-weight: 600; font-size: 15px; padding: 10px 8px 10px 0; border-bottom: 2px solid #17131A; width: 40%">기준</th><th scope="col" style="text-align: left; font-weight: 600; font-size: 15px; padding: 10px 8px 10px 0; border-bottom: 2px solid #17131A; width: 20%">지금</th><th scope="col" style="text-align: left; font-weight: 600; font-size: 15px; padding: 10px 8px 10px 0; border-bottom: 2px solid #17131A; width: 20%">필요</th><th scope="col" style="text-align: left; font-weight: 600; font-size: 15px; padding: 10px 8px 10px 0; border-bottom: 2px solid #17131A; width: 20%">결과</th></tr></thead><tbody>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">2학년 1학기 과학 일반 선택</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.f0.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">4과목</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.f0.color}">${v.ev.f0.state}</span></td></tr>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">과학 진로 선택</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.f1.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">6과목 이상</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.f1.color}">${v.ev.f1.state}</span></td></tr>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">과학·수학·정보 합계</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.f2.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.focusNeed}학점 이상</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.f2.color}">${v.ev.f2.state}</span></td></tr>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">과학 융합 선택·정보 과목 (권장)</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.f3.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">2과목 이상</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.f3.color}">${v.ev.f3.state}</span></td></tr>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">수학 선택과목 (권장)</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.f4.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">4과목 이상</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.f4.color}">${v.ev.f4.state}</span></td></tr>
</tbody></table>
</div>` : null}
<div style="margin-top: 28px; font-size: 16px">${(v.cover ?? []).map((c) => html`<div style="padding: 8px 0"><div style="font-weight: 700">${c.name}</div>${(c.lines ?? []).map((l) => html`<div style="display: flex; gap: 14px"><span style="flex: none; min-width: 86px; font-weight: 600">${l.count}</span><span>${l.rest}</span></div>`)}</div>`)}</div>
</section>
<section style="flex: 1 1 340px; min-width: 0">
<h2 style="margin: 0 0 6px; font-size: 20px; font-weight: 700">교과(군)별 필수 이수학점</h2>
<table class="t" style="width: 100%; font-size: 16px; line-height: 1.5"><thead><tr><th scope="col" style="text-align: left; font-weight: 600; font-size: 15px; padding: 10px 8px 10px 0; border-bottom: 2px solid #17131A; width: 40%">교과(군)</th><th scope="col" style="text-align: left; font-weight: 600; font-size: 15px; padding: 10px 8px 10px 0; border-bottom: 2px solid #17131A; width: 20%">지금</th><th scope="col" style="text-align: left; font-weight: 600; font-size: 15px; padding: 10px 8px 10px 0; border-bottom: 2px solid #17131A; width: 20%">필요</th><th scope="col" style="text-align: left; font-weight: 600; font-size: 15px; padding: 10px 8px 10px 0; border-bottom: 2px solid #17131A; width: 20%">결과</th></tr></thead><tbody>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">국어</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.a0.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">8학점</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.a0.color}">${v.ev.a0.state}</span></td></tr>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">수학</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.a1.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">8학점</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.a1.color}">${v.ev.a1.state}</span></td></tr>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">영어</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.a2.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">8학점</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.a2.color}">${v.ev.a2.state}</span></td></tr>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">한국사</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.a3.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">6학점</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.a3.color}">${v.ev.a3.state}</span></td></tr>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">사회(역사·도덕 포함)</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.a4.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">8학점</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.a4.color}">${v.ev.a4.state}</span></td></tr>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">과학</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.a5.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">10학점</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.a5.color}">${v.ev.a5.state}</span></td></tr>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">체육</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.a6.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">10학점</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.a6.color}">${v.ev.a6.state}</span></td></tr>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">예술</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.a7.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">10학점</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.a7.color}">${v.ev.a7.state}</span></td></tr>
<tr><th scope="row" style="text-align: left; font-weight: 600; padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">기술·가정, 정보, 제2외국어, 한문, 교양</th><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">${v.ev.a8.have}</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top">16학점</td><td style="padding: 10px 8px 10px 0; border-bottom: 1px solid #F3CEDD; vertical-align: top; font-weight: 600"><span style="white-space: nowrap; color: ${v.ev.a8.color}">${v.ev.a8.state}</span></td></tr>
</tbody></table>
</section>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); border-top: 2px solid #B3205A; gap: 0 28px; padding: 20px 0">
${(v.ordered ?? []).map((s) => html`
<section style="padding: 8px 0 16px"><div style="font-size: 15px; font-weight: 600; color: #B3205A">${s.when}</div><h2 style="margin: 0 0 8px; font-size: 20px; font-weight: 700">${s.name}</h2>
${(s.picks ?? []).map((n) => html`<div style="display: flex; align-items: center; gap: 10px; min-height: 40px; border-top: 1px solid #F3CEDD; font-size: 16px; font-weight: 600"><span aria-hidden="true" style="width: 12px; height: 21px; border-radius: 6px; background: #17131A; flex: none"></span><span style="flex: 1">${n.name}</span><span style="font-size: 13px; font-weight: ${n.gradeWeight}; color: ${n.gradeColor}">${n.grade}</span></div>`)}
${s.left ? html`<div style="border-top: 1px solid #F3CEDD; padding-top: 8px; font-size: 15px">${s.left}과목 비어 있어요</div>` : null}</section>
`)}
</div>
<section style="border-top: 2px solid #B3205A; padding: 20px 0 28px">
<h2 style="margin: 0; font-size: 20px; font-weight: 700">상담용 결과지</h2>
<p style="margin: 0 0 14px; font-size: 16px">A4 한 장으로 나와요. 학번과 이름은 적지 않아도 되고, 밖으로 보내지 않으며 창을 닫으면 지워져요.</p>
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px">
<label style="flex: 0 1 160px; font-size: 15px">학번<input type="text" inputmode="numeric" autocomplete="off" maxlength="12" value=${v.student.number} onInput=${v.setNumber} class="field"/></label>
<label style="flex: 0 1 200px; font-size: 15px">이름<input type="text" autocomplete="off" maxlength="20" value=${v.student.name} onInput=${v.setName} class="field"/></label>
<button type="button" onClick=${v.print} style="font: inherit; min-height: 52px; padding: 0 32px; border: 0; background: #17131A; color: #FFFFFF; font-size: 18px; font-weight: 600; cursor: pointer">결과지 출력</button>
</div>
</section>
<p style="margin: 0 0 20px; font-size: 16px; max-width: 760px">과목을 고르는 것만으로 학점이 인정되지는 않아요. 공통 과목은 출석률 2/3 이상과 학업성취율 40% 이상, 선택 과목은 출석률 2/3 이상이어야 해요. 총 이수학점에는 창의적 체험활동 18학점을 더했어요. 졸업 여부는 학교가 최종 확인해요.</p>
<button type="button" onClick=${v.toChoose} style="font: inherit; min-height: 60px; padding: 0 36px; border: 0; background: #17131A; color: #FFFFFF; font-size: 19px; font-weight: 600; cursor: pointer">과목 고르기로 돌아가기</button>
</main>
` : null}
<footer style="align-items: center; margin-top: 40px; border-top: 1px solid #E7A3BF; padding-top: 14px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 24px; font-size: 14px; color: #5E5560"><span>고른 내용은 이 기기에만 저장돼요. 편제표 기준일 ${v.asOf}</span><button type="button" onClick=${v.resetAll} style="font: inherit; min-height: 44px; padding: 0; border: 0; background: none; color: #17131A; text-decoration: underline; text-underline-offset: 4px; cursor: pointer">저장된 내용 모두 지우기</button></footer>
</div>`;
