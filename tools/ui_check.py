"""브라우저로 전체 흐름을 눌러 본다. 사용: python3 tools/ui_check.py [주소] [그림 폴더]"""
import re, http.server, functools, pathlib, sys, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent / 'app'
out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else '/tmp/shots'); out.mkdir(exist_ok=True)
url = sys.argv[1] if len(sys.argv) > 1 else ''
if not url:
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(root)))
    threading.Thread(target=srv.serve_forever, daemon=True).start(); url = f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--no-sandbox']); ctx = b.new_context(viewport={'width': 1360, 'height': 860}); pg = ctx.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    btn = lambda name, **k: pg.get_by_role('button', name=name, **k)
    pg.goto(url, wait_until='domcontentloaded'); pg.wait_for_selector('h1'); pg.screenshot(path=out / '1-start.png')
    btn('안내', exact=True).click(); assert pg.locator('dialog').is_visible(); pg.screenshot(path=out / 'guide.png'); btn('닫기').click()
    btn('2026년 입학 2027').click(); btn('2026년 입학생으로 시작하기').click()
    pg.fill('#q', '경희대 화학'); btn('경희대 화학과').click(); pg.wait_for_selector('text=담은 학과 1/3'); pg.screenshot(path=out / '2-programs.png')
    btn('과목 고르기', exact=True).click(); pg.locator('h1', has_text='11칸 중 11칸').wait_for()
    btn('핵심·권장과목부터 채우기').click(); pg.locator('h1', has_text='11칸 중 8칸').wait_for(); pg.screenshot(path=out / '3-choose.png')
    assert pg.get_by_text('5단계/등급 없음').count() > 5
    btn('마킹 모두 지우기').first.click(); pg.locator('h1', has_text='11칸 중 11칸').wait_for(); btn('되돌리기').click(); pg.locator('h1', has_text='11칸 중 8칸').wait_for(); pg.screenshot(path=out / 'full.png', full_page=True)
    pick = lambda *ns: [pg.locator('button[aria-pressed="false"]', has_text=re.compile(rf'^\s*{n}(일반|진로|융합)')).first.click() for n in ns]
    pick('언어생활 탐구', '기하', '영미 문학 읽기', '인공지능 수학', '심화 영어', '수학과 문화', '미디어 영어'); pg.get_by_text('국·영·수를 3학점 줄여야 해요').wait_for()
    btn('과목 추가').click(); pg.get_by_label('과목명').fill('로봇과 공학세계'); pg.locator('select').nth(0).select_option('기술·가정'); pg.locator('select').nth(1).select_option('2')
    pg.get_by_text('84/82학점').wait_for()
    pg.reload(); pg.get_by_text('84/82학점').wait_for(); assert pg.get_by_label('과목명').input_value() == '로봇과 공학세계'
    btn('이수 점검 보기').click(); pg.locator('h1', has_text='고칠 점이 1개').wait_for(); pg.screenshot(path=out / '4-review.png', full_page=True)
    btn('고치러 가기').click(); pg.wait_for_url('**#choose'); pg.go_back(); pg.wait_for_url('**#review')
    pg.get_by_label('학번').fill('20305'); pg.get_by_label('이름').fill('홍길동'); pg.pdf(path=out / 'sheet.pdf', prefer_css_page_size=True, print_background=True)
    btn('저장된 내용 모두 지우기').click(); btn('되돌리기').click(); pg.goto(url + '#choose'); pg.get_by_text('84/82학점').wait_for()
    # 출력지가 가장 길어지는 경우: 요구 과목이 많은 학과 3개 + 과학중점 + 다 채움
    pg.evaluate("""async () => { const {DATA} = await import('./js/data.js'); const ids = [...DATA.programs].sort((a, b) => (b[7].length + b[9].length + b[5].length / 40) - (a[7].length + a[9].length + a[5].length / 40)).slice(0, 3).map(p => p[0]);
      localStorage.setItem('jmcourse:v1', JSON.stringify({year: '2027', ids, sel: {2027: ['중국어'], 2026: []}, joint: {2027: [1,2,3].map(i => ({name: '아주 긴 공동교육과정 과목 이름 ' + i, area: '과학', cr: '3'})), 2026: []}, focus: {2027: true, 2026: false}})); }""")
    pg.reload(); pg.wait_for_selector('.sheet', state='attached'); pg.wait_for_timeout(300)
    s = pg.evaluate("(() => { const s = document.querySelector('.sheet'); return [s.className, s.scrollHeight, s.clientHeight]; })()"); print('긴 출력지', s); assert s[1] <= s[2] + 1
    pg.pdf(path=out / 'sheet-long.pdf', prefer_css_page_size=True, print_background=True)
    pg.goto(url + '#review'); pg.set_viewport_size({'width': 375, 'height': 812}); pg.wait_for_timeout(300); pg.screenshot(path=out / 'm-review.png', full_page=True)
    for h in ['start', 'programs', 'choose', 'review']:
        pg.goto(url + '#' + h); pg.wait_for_timeout(200); w = pg.evaluate('document.documentElement.scrollWidth'); assert w <= 375, (h, w)
    pg.goto(url + '#choose'); pg.wait_for_timeout(200); pg.screenshot(path=out / 'm-choose.png')
    pg.goto(url + '#start'); pg.wait_for_timeout(200); pg.screenshot(path=out / 'm-start.png', full_page=True)
    assert not errs, errs
    import subprocess
    for f in ['sheet', 'sheet-long']: assert 'Pages:           1\n' in subprocess.run(['pdfinfo', out / f'{f}.pdf'], capture_output=True, text=True).stdout, f
    print('통과'); b.close()
