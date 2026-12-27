"""Offline graphics checks for the built planner. Run with Python and Playwright."""
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

planner = Path(__file__).resolve().parents[1] / 'index.html'


def check_graphics(page):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda c: errors.append(c.text[:350]) if c.type == 'error' else None)
    # A local origin allows a real reload and persisted preferences without a server.
    page.route('http://localhost/planner.html', lambda r: r.fulfill(path=planner, content_type='text/html'))
    page.context.set_offline(True)
    page.set_default_timeout(90000)

    def settle():
        page.wait_for_function('window.__cinema && __cinema.frames()>0 && __cinema.idle()')
        assert not errors, errors

    def start(reload=False):
        if reload:
            page.reload()
        else:
            page.goto('http://localhost/planner.html#brick')
        settle()
        page.evaluate("""window.m=__cinema;window.pixels=()=>{
            const cv=document.querySelector('#stage canvas');
            return cv.width*cv.height;
        }""")

    def choose(label, key, shadow, limit):
        modes = page.get_by_role('group', name='Display quality', exact=True)
        button = modes.get_by_role('button', name=label, exact=True)
        button.click()
        settle()
        assert button.get_attribute('aria-pressed') == 'true'
        assert page.evaluate('m.quality()') == key
        assert page.evaluate("localStorage.getItem('basement-cinema-quality')") == key
        assert page.evaluate('m.perf().shadowSize') == shadow
        assert 0 < page.evaluate('pixels()') <= limit
        assert button.evaluate('b=>b===document.activeElement')
        return page.evaluate('[m.perf().programs,m.perf().textures]')

    start()
    assert page.evaluate('m.quality()') == 'balanced'
    initial = page.evaluate('m.state()')
    page.evaluate('window.meshIds=[];m.scene.traverse(o=>{if(o.isMesh)meshIds.push(o.uuid)})')
    frames = page.evaluate('m.frames()')
    page.locator('#toggleLeft').click()
    page.locator('[data-tab="light"]').click()
    settle()
    assert frames == page.evaluate('m.frames()')
    usage = []
    for _ in range(2):
        choose('Standard', 'fast', 0, 1350000)
        choose('Balanced', 'balanced', 640, 2073600)
        usage.append(choose('High', 'high', 1024, 3200000))
    assert usage[0] == usage[1], usage
    assert page.evaluate('m.state()') == initial
    assert page.evaluate("""()=>{
        const ids=[];m.scene.traverse(o=>{if(o.isMesh)ids.push(o.uuid)});
        return JSON.stringify(ids)===JSON.stringify(meshIds);
    }""")
    start(reload=True)
    assert page.evaluate('m.quality()') == 'high'
    print('Graphics switches kept the model intact and High survived reload.')
    shadows = page.evaluate('m.perf().shadowBuilds')
    page.evaluate("m.applyScene('work');m.goPreset('sofa')")
    page.wait_for_function('!m.idle() && pixels()<=600000')
    settle()
    assert shadows == page.evaluate('m.perf().shadowBuilds')
    assert page.evaluate('pixels()') > 600000
    frames = page.evaluate('m.frames()')
    page.wait_for_timeout(450)
    assert frames == page.evaluate('m.frames()')
    # A geometry edit must invalidate the same cache that camera moves keep.
    page.evaluate("m.rebuild()")
    settle()
    assert page.evaluate('m.perf().shadowBuilds') > shadows
    page.locator('#mode-walk').click()
    settle()
    before = page.evaluate('m.camera().position.toArray()')
    page.keyboard.down('w')
    page.wait_for_function('!m.idle() && pixels()<=600000')
    page.wait_for_function('pos=>m.camera().position.toArray().some((v,i)=>v!==pos[i])', arg=before)
    page.keyboard.up('w')
    settle()
    assert page.evaluate('pixels()') > 600000
    print('Walk, motion resolution, still refinement and idle rendering passed.')
    page.evaluate("m.goPreset('sectional',true);m.setQuality('balanced')")
    settle()
    page.locator('#photoBtn').click()
    page.get_by_role('button', name='Capture settings').click()
    page.locator('#photoMenu').get_by_role('button', name='4K', exact=True).click()
    page.locator('.ph-shutter').click()
    page.wait_for_function("document.querySelector('#photoResult .ph-shot')?.naturalWidth>0")
    assert page.locator('#photoResult .ph-shot').evaluate('im=>[im.naturalWidth, im.naturalHeight]') == [4096,3072]
    settle()
    assert page.evaluate("m.quality()==='balanced' && m.perf().shadowSize===640 && pixels()<=2073600")
    print('4K High photo and return to Balanced passed.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'),
                                     args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        check_graphics(browser.new_page(viewport=dict(width=1440,height=900),device_scale_factor=2))
        browser.close()
