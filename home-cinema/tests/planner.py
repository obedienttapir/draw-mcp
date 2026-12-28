"""Browser checks for index.html. Use --covers to refresh the embedded opening views."""
import argparse
import base64
import math
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]


def check_plans(page):
    room = page.locator('#roomJump')
    title = page.locator('#planTitle')
    initial = page.evaluate('m.state()')
    page.locator('#mode-plan').tap()

    def check(name):
        page.evaluate('render()')
        assert page.evaluate("m.mode() === 'plan'")
        assert title.is_visible() and title.text_content() == name
        assert page.locator('#planDims').get_attribute('aria-pressed') == 'true'
        assert page.locator('#planInk .dim').count() >= 5
        assert all(s not in page.locator('#planFacts').text_content() for s in ['NaN','undefined','Infinity'])
        assert page.evaluate("""()=>{
          const ink=document.querySelector('#planInk');
          const notes=document.querySelector('#planNotes').getBoundingClientRect();
          const boxes=Array.from(ink.querySelectorAll('.plan-value rect,.plan-room rect'),el=>el.getBoundingClientRect());
          const overlaps=(a,b)=>a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top;
          return !/NaN|Infinity|undefined/.test(ink.innerHTML) && boxes.every((a,i)=>
            a.left>=0 && a.right<=innerWidth && a.top>=0 && a.bottom<=innerHeight &&
            !overlaps(a,notes) && !boxes.slice(i+1).some(b=>overlaps(a,b)));
        }"""), name

    check('Laundry')
    assert room.input_value() == '5'
    assert '69″ × 33½″' in page.locator('#planFacts').text_content()
    assert {'A 5½″','B 71¼″','C 24½″','D 56¼″','E 62¾″','F 24½″','G 34¼″','H 103″','I 37″'} <= set(page.locator('#planInk .dim').all_text_contents())
    page.locator('#planExpand').tap()
    assert page.locator('#planExpand').get_attribute('aria-expanded') == 'true'
    page.locator('#planUnits').tap()
    assert '97″ × 127½″' in page.locator('#planSubtitle').text_content()
    page.locator('#planExpand').tap()
    page.locator('#planUnits').tap()
    page.locator('#planDims').tap()
    page.evaluate('render()')
    assert not title.is_visible() and page.locator('#planInk .dim').count() == 0
    page.locator('#planDims').tap()
    check('Laundry')
    base = page.locator('#planInk path').first.get_attribute('d')
    page.evaluate('m.camera().zoom=1.2;m.camera().updateProjectionMatrix();render()')
    assert base != page.locator('#planInk path').first.get_attribute('d')
    page.locator('#planFit').tap()
    check('Laundry')
    assert base == page.locator('#planInk path').first.get_attribute('d')
    room.select_option('0')
    check('Basement')
    assert page.locator('#planInk .plan-room').count() == 7
    assert '31′ 11″' in page.locator('#planInk .dim').all_text_contents()
    assert '36′ 10″' in page.locator('#planInk .dim').all_text_contents()
    page.locator('#planInk [data-room="1"]').tap()
    check('Cinema')
    assert room.input_value() == '1'
    assert 'Opening 10′-9″' in page.locator('#planInk .dim').all_text_contents()
    assert 'From the sofa' in page.locator('#planFacts').text_content()
    assert 'Furniture' in page.locator('#planFacts').text_content()
    for key,name in [('2','Bedroom'),('3','Furnace'),('4','Storage'),('7','Hall'),('6','Bathroom'),('wet','Bath + laundry')]:
        room.select_option(key)
        check(name)
    page.locator('#planInk [data-room="5"]').tap()
    check('Laundry')
    page.locator('#focusBtn').tap()
    page.evaluate('render()')
    assert not title.is_visible() and page.locator('#planInk .dim').count() >= 5
    page.locator('#restoreBtn').tap()
    # Rotate the phone and widen the window. Desktop panels can also be
    # open on a breakpoint change, so exercise both desktop fits.
    room.select_option('0')
    for width,height in [(760,360),(1440,960),(412,875)]:
        page.set_viewport_size(dict(width=width,height=height))
        page.wait_for_function("document.querySelector('#planInk').clientWidth===innerWidth && Math.abs(m.camera().right-m.camera().left)>1")
        page.locator('#planFit').tap()
        check('Basement')
        assert page.locator('#planInk .plan-room').count() == 7
        if width>900:
            page.evaluate("""()=>{for(const b of document.querySelectorAll('.topbar [aria-expanded=true]'))b.click()}""")
            check('Basement')
            assert 'below' not in page.locator('#planNotes').get_attribute('class')
            assert '30″' in page.locator('#planInk .dim').all_text_contents()
    room.select_option('5')
    page.locator('#mode-orbit').tap()
    assert room.input_value() == '5' and not page.locator('#planInk').is_visible()
    assert not title.is_visible() and page.evaluate('m.state()') == initial
    print('Dimension chains and all 9 plan views, room navigation, fit, units and focus passed.')


def check_sectional(page):
    room = page.locator('#roomJump')
    room.select_option('1')
    menu = page.get_by_label('Sectional',exact=True)
    assert menu.input_value() == 'enval' and menu.locator('option:checked').text_content() == 'The Brick'
    before = page.evaluate('m.state()')
    page.get_by_role('button',name='View couch',exact=True).tap()
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert page.evaluate("""()=>{
      const {x,y}=m.pieceScreen('sectional');
      return m.mode()==='orbit' && x>0 && x<innerWidth && y>0 && y<innerHeight;
    }""")

    # Keep both arms visible when rotating a tablet or widening the window.
    for width,height in [(1280,780),(412,875)]:
        page.set_viewport_size(dict(width=width,height=height))
        page.wait_for_function("()=>Math.abs(m.camera().aspect-innerWidth/innerHeight)<.002")
        assert not page.locator('.topbar [aria-expanded=true]').count()

    def check_pose(opened):
        page.evaluate('render()')
        sofa, = [it for it in page.evaluate("m.dimensions().furniture") if it[0]=='sectional']
        assert sofa[1:5] == ['enval',127,96,True]
        assert all(abs(a-b)<.01 for a,b in zip(sofa[5]+sofa[6],[94.5,0,-103,221.5,34,-7]))
        # The pull-out and chaise share a front edge and seat height. Measure
        # their transformed cushions, independently of the catalogue sizes.
        cushions = page.evaluate("""()=>{
          const pads=m.scene.getObjectsByProperty('name','The Brick · sleeper cushion');
          return [object('The Brick · one-piece chaise'),...pads].map(o=>{
            o.geometry.computeBoundingBox();
            const box=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
            return [box.min.z,box.max.y];
          });
        }""")
        assert len(cushions) == (3 if opened else 1)
        assert all(abs(z+72)<.15 and abs(y-18.95)<.02 for z,y in cushions)
        page.get_by_role('button',name='Close sleeper' if opened else 'Open sleeper',exact=True).tap()

    check_pose(False)
    check_pose(True)
    page.locator('#undoBtn').tap()
    assert page.get_by_role('button',name='Close sleeper',exact=True).is_visible()
    page.locator('#mode-plan').tap()
    page.evaluate('render()')
    facts=page.locator('#planFacts').text_content()
    assert all(s in facts for s in ['The Brick · Sleeper open','Right chaise65″','Body depth37″'])
    page.locator('#mode-orbit').tap()
    menu.select_option('zigane')
    assert not page.get_by_role('button',name='Close sleeper',exact=True).count()
    assert page.evaluate("m.dimensions().furniture.find(it=>it[0]==='sectional').slice(1,4)") == ['zigane',105,90]
    menu.select_option('enval')
    assert page.evaluate('m.state()') == before
    room.select_option('5')
    print('The Brick dimensions, level pull-out, undo, measurements and alternate seating passed.')


def check_north_wall(page):
    # The v5 planner could re-save the old 84" common-cut layout with a
    # 1" left return, a 15.5" right return and a wall through the bed.
    page.evaluate("""()=>{
      const s=structuredClone(m.state());
      s.rev=5;
      Object.assign(s.room,{fireWall:163,bayDepth:38,pilasterD:24,
        bayReturnLeft:1,bayReturnRight:15.5,bayFace:85.5});
      s.items=s.items.filter(i=>i.x>=0||i.y<0);
      s.items.push(
        {id:'bed',type:'bedFrame',x:-110.5,y:130,rot:270,p:{board:'padded'}},
        {id:'mat',type:'wovenMat',x:-102,y:111,rot:180,p:{w:105,d:100,tone:'sage'}},
        {id:'night',type:'bedside',x:-146,y:80,rot:270,p:{w:18,built:'no'}},
        {id:'chair',type:'loungeChair',x:-28,y:139,rot:151,p:{},s:{variant:'frame'}},
        {id:'speaker',type:'subwoofer',x:87,y:161,rot:135,p:{}});
      Object.assign(s.items.find(i=>i.id==='olive'),{x:52,y:153});
      window.loadLayout=o=>{
        document.querySelector('#codeText').value=JSON.stringify(o);
        document.querySelector('#codeApply').click();
      };
      loadLayout(s);
      window.bedroomLimit=()=>{
        let north;
        m.scene.traverse(o=>{
          if(!o.userData.floor)return;
          const g=o.geometry;g.computeBoundingBox();
          const {min,max}=g.boundingBox;
          if(min.x===-155 && max.x===-6)north=-min.z;
        });
        return north;
      };
    }""")
    page.locator('#roomJump').select_option('0')
    page.locator('#mode-plan').tap()
    page.evaluate('render()')
    assert page.evaluate('bedroomLimit()') == 131
    rows = page.evaluate('m.dimensions()')
    assert rows['geometry']['northWall'] == [
        [228,130],[202,130],[202,161.75],[178.75,185],[95.25,185],[73,162.75],[73,131],[0,131]]
    # The cap has square ends where it meets the side walls. Missing the
    # lower vertices left open triangles in the floor plan.
    cap = page.evaluate("""()=>{const pos=object('Alcove · mitered wall cap').geometry.attributes.position;
      return Array.from({length:pos.count},(_,i)=>[pos.getX(i),-pos.getZ(i)])}""")
    for corner in ([-6,131],[-6,137],[234,130],[234,136]):
        assert corner in cap
    pieces = {item[0]:item for item in rows['furniture']}
    for key in ('bed','mat','night','chair','olive','speaker'):
        assert pieces[key][4], pieces[key]
    for key in ('bed','mat','night','chair'):
        assert pieces[key][5][2] >= -131 and pieces[key][6][2] <= 0, pieces[key]
    repaired = page.evaluate('m.state()')
    items = {i['id']:i for i in repaired['items']}
    assert items['bed']['y']-items['night']['y'] == 50
    assert [items['speaker']['x'],items['speaker']['y']] == [87,161]
    page.locator('#roomJump').select_option('1')
    page.locator('#mode-plan').tap()
    page.evaluate('render()')
    assert page.locator('#labels .dim').all_text_contents().count('31.75″') == 2
    assert 'Face 6′-11½″' in page.locator('#labels').text_content()
    widths = page.evaluate("""()=>{const a=[];m.scene.traverse(o=>{
        if(o.userData.bay)a.push(o.geometry.parameters.width)
    });return a}""")
    assert widths.count(31.75) == 2 and 83.5 in widths
    page.locator('#mode-walk').tap()
    page.evaluate('render()')
    assert page.evaluate("m.mode() === 'walk' && m.camera().position.toArray().every(Number.isFinite)")
    page.locator('#mode-orbit').tap()
    page.evaluate('loadLayout(m.state())')
    assert page.evaluate('m.state()') == repaired
    # User edits and Undo must move the floor and its dimensions with the wall.
    page.locator('#roomJump').select_option('2')
    page.locator('#mode-plan').tap()
    page.evaluate("""()=>{const slider=document.querySelector('#room-fireWall');
      slider.value=143;slider.dispatchEvent(new Event('input'));
      slider.dispatchEvent(new Event('change'))}""")
    page.wait_for_function('bedroomLimit() === 143')
    assert '143″' in page.locator('#planFacts').text_content()
    page.locator('#undoBtn').tap()
    assert page.evaluate('bedroomLimit()') == 131
    assert '131″' in page.locator('#planFacts').text_content()
    page.locator('#roomJump').select_option('1')
    log = page.evaluate('m.planShot({cx:114,cy:45,scale:1}).log')
    assert any(row.get('text') == 'Face 6′-11½″' for row in log)
    page.evaluate('m.endPlanShot()')
    assert page.evaluate('m.state()') == repaired
    # An older site reset could repair the room but leave the chair outside.
    page.evaluate("""()=>{const s=structuredClone(m.state());s.rev=5;
      s.items.find(i=>i.id==='chair').y=139;
      delete s.basementFurnished;loadLayout(s);render()}""")
    assert page.evaluate('m.state()') == repaired
    print('Draft layout repair, room boundaries, furniture, phone dimensions, Walk and Undo passed.')


def run(page, covers):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda c: errors.append(c.text[:350]) if c.type == 'error' else None)
    page.on('request', lambda r: errors.append(r.url) if r.url.startswith('http') else None)
    page.context.set_offline(True)
    page.set_default_timeout(90000)
    page.set_content((root/'index.html').read_text(encoding='utf-8'))
    page.wait_for_function('window.__cinema && __cinema.frames()>0 && __cinema.idle()')
    assert page.locator('#roomJump').input_value() == '5'
    assert page.evaluate("__cinema.quality()==='fast'")
    assert page.locator('#stage canvas').evaluate('cv=>0<cv.width*cv.height && cv.width*cv.height<=1100000')
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.evaluate('window.m=__cinema;m.pause(true);m.pixelRatio(1)')
    if covers:
        for name, w, h in [('tall', 456, 992), ('wide', 1016, 620)]:
            page.set_viewport_size(dict(width=w, height=h))
            page.wait_for_function('()=>Math.abs(m.camera().aspect-innerWidth/innerHeight)<.002')
            url = page.evaluate("m.capture('image/webp',.76)")
            (root / 'src/previews' / (name + '.webp')).write_bytes(base64.b64decode(url.split(',')[1]))
            print('Rendered', name, flush=True)
    page.set_viewport_size(dict(width=412, height=875))
    page.wait_for_function('()=>Math.abs(m.camera().aspect-innerWidth/innerHeight)<.002')
    page.evaluate("""window.render=()=>{m.capture(null);m.scene.updateMatrixWorld(true)};
        window.object=name=>m.scene.getObjectByName(name);
        window.leaf=()=>object('Laundry · inward swing, 30 inch door');
        window.slab=()=>object('Laundry · unfinished concrete');render()""")
    # New layouts open on Fleur. Explicitly return to the empty shell for
    # the original appliance coordinates and tile preview checks below.
    assert page.get_by_label('Laundry design',exact=True).input_value()=='fleur'
    assert page.get_by_label('Fleur finish',exact=True).input_value()=='mist'
    check_plans(page)
    check_sectional(page)
    page.get_by_label('Laundry design',exact=True).select_option('original')
    page.evaluate('render()')
    measure = page.evaluate("m.dimensions()")
    assert measure['geometry']['bay'][1] == [73, 162.75]
    assert measure['geometry']['bay'][4] == [202, 161.75]
    assert page.evaluate("object('Laundry · 84¾ inch ceiling').position.y") == 84.75
    assert page.evaluate("object('Wall D · capped drain and supplies').position.toArray()") == [-64,14,237.25]
    assert page.evaluate("object('Wall D · capped drain and supplies').rotation.y") == math.pi/2
    assert page.evaluate("""()=>{const g=object('Laundry · recessed niche back');
        return g.position.x+g.geometry.parameters.width/2}""") == -75.25
    assert page.evaluate("object('Electrolux · washer').matrixWorld.elements[14]") == 166
    assert page.evaluate("object('Electrolux · dryer').matrixWorld.elements[14]") == 193.5
    assert page.evaluate('leaf().rotation.y') == -math.pi / 2
    assert page.evaluate('slab().material.roughness') == .98
    def button(label):
        page.get_by_role('button', name=label, exact=True).tap()
    button('Close door')
    page.evaluate('render()')
    assert page.evaluate('leaf().rotation.y') == 0
    button('Open door')
    button('Tile preview')
    page.evaluate('render()')
    assert page.evaluate('slab().material.roughness') == .48
    button('Bare floor')
    view = page.get_by_label('Laundry view', exact=True)
    for v in ('corner','facing','entry','above','connections'):
        view.select_option(v)
        page.evaluate('render()')
        assert page.evaluate("object('Electrolux washer and dryer').visible") == (v != 'connections')
        assert page.evaluate("m.camera().position.toArray().every(Number.isFinite)")
        if v == 'facing':
            assert page.evaluate("m.camera().getWorldDirection(m.camera().position.clone()).x") < -.95
    button('Sizes')
    assert page.locator('#laundrySheet').is_visible()
    assert page.locator('#laundrySheet .different').count() == 2
    assert 'Drain from D/E corner' in page.locator('#laundrySheet').inner_text()
    assert page.evaluate("""()=>{const s=document.querySelector('#laundrySheet svg'),
        cut=s.querySelector('rect').getBBox(), p=s.querySelector('circle').getBBox();
        return cut.width>cut.height && p.y<cut.y && p.x>cut.x && p.x+p.width<cut.x+cut.width}""")
    button('Cinema & rooms')
    assert page.locator('#dimensions svg').text_content().count('31.75″') == 2
    button('View TV alcove')
    assert page.locator('#roomJump').input_value() == '1'
    page.evaluate('render()')
    walls = page.evaluate("""()=>{const result=[];m.scene.traverse(o=>{
      if(o.userData.bay && o.userData.wall)result.push(o.geometry.parameters.width)
    });return result}""")
    assert walls.count(31.75) == 2 and 83.5 in walls, walls
    page.locator('#roomJump').select_option('wet')
    button('Open shower')
    page.evaluate('render()')
    assert page.evaluate("object('Sliding shower panel').position.x") == 37
    button('Close shower')
    page.locator('#roomJump').select_option('5')
    page.locator('#mode-walk').tap()
    page.evaluate('render()')
    assert page.evaluate("m.mode()") == 'walk'
    page.locator('#mode-orbit').tap()
    assert page.evaluate("m.mode()") == 'orbit'
    # The proposals must be reversible, not replacements for the existing room.
    original=page.evaluate("m.dimensions().laundry")
    other=page.evaluate("[m.state().items,m.state().room,m.state().finish]")
    button('5 designs')
    assert page.locator('#laundryOptions article').count() == 5
    results=page.locator('#laundryOptions .laundryResult')
    assert results.all_text_contents()==['6.25″ too long']*3+['Counter rail · 4″ clear']*2
    button('Dress 60″')
    assert results.last.inner_text()=='Dress bay · 8″ clear'
    button('Shorts 19″')
    assert page.locator('.laundryResult.fits').count()==5
    page.locator('#garmentLength').fill('67.5')
    assert results.last.inner_text()=='0.5″ gap · tight'
    assert page.locator('.laundryResult.fits').count()==0
    button('Shirt 36″')
    button('View Tidepool')
    pick=page.get_by_label('Laundry design',exact=True)
    for key in ('tidepool','confetti','bloom','celeste'):
        if pick.input_value()!=key:
            pick.select_option(key)
        page.evaluate('render()')
        assert page.evaluate("m.dimensions().laundry")==original
        assert page.evaluate("[m.state().items,m.state().room,m.state().finish]")==other
        assert page.evaluate("object('Electrolux · washer').matrixWorld.elements[14]")==184.25
        assert page.evaluate("object('Electrolux · dryer').matrixWorld.elements[14]")==212.25
        assert page.evaluate("object('D · deep basin').matrixWorld.elements[14]")==237.25
        assert page.evaluate("object('D · deep basin').parent.position.x")==-64
        assert page.evaluate("object('E · mirror glass').matrixWorld.elements.slice(12,15)")==[-20.75,10,251]
        assert page.evaluate("slab().material.map.repeat.x")==1/48
        assert page.evaluate("slab().material.map.image.width")==960
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert page.evaluate("object('H · shirt rail').matrixWorld.elements[13]")==80.25
    assert page.evaluate("object('D · dress rail').matrixWorld.elements[13]")==72.5
    assert page.evaluate("object('D · removable drip tray').matrixWorld.elements[13]")==4.25
    assert page.evaluate("object('D · 60″ dress').matrixWorld.elements[14]")==208.75
    button('Undo')
    assert pick.input_value()=='bloom'
    button('Compare')
    button('Dress 60″')
    button('View Céleste →')
    assert pick.input_value()=='celeste'
    assert view.input_value()=='facing'
    view.select_option('ironing')
    button('Open board')
    page.evaluate('render()')
    assert page.evaluate("object('I · folding ironing board').rotation.x")==math.pi/2
    button('Stow board')
    view.select_option('above')
    page.evaluate('render()')
    assert page.evaluate("!object('D · niche and upright cupboard').visible")
    assert page.evaluate("object('D · cupboard in cutaway').visible")
    assert page.evaluate("!object('H · wall storage and rails').visible")
    assert page.evaluate("object('I · ironing bracket').visible===false")
    view.select_option('connections')
    page.evaluate('render()')
    assert not page.evaluate("object('I · ironing bracket').visible")
    assert not page.evaluate("object('Electrolux washer and dryer').visible")
    assert page.evaluate("object('H · electrical, water and vent').visible")
    view.select_option('facing')
    page.evaluate('render()')
    assert page.evaluate("object('I · folding ironing board').rotation.x")==0
    assert page.evaluate("object('I · ironing bracket').visible")
    assert page.evaluate("m.camera().getWorldDirection(m.camera().position.clone()).x") < -.95
    button('Sizes')
    assert '102″ × 33.5″' in page.locator('#laundrySheet').inner_text()
    assert 'D · tray to pole' in page.locator('#laundrySheet').inner_text()
    assert 'Dress' in page.locator('#laundrySheet svg').text_content()
    assert 'Ironing' in page.locator('#laundrySheet svg').text_content()
    button('Close dimensions')
    button('Compare')
    button('Dress 60″')
    button('View Fleur →')
    assert pick.input_value()=='fleur' and view.input_value()=='cupboard'
    page.evaluate('render()')
    assert page.evaluate("m.dimensions().laundry")==original
    assert page.evaluate("[m.state().items,m.state().room,m.state().finish]")==other
    assert page.evaluate("object('D · deep basin').matrixWorld.elements[14]")==237.25
    assert page.evaluate("object('H · dress rail').matrixWorld.elements[13]")==72.5
    assert page.evaluate("object('D · drying rail').matrixWorld.elements[13]")==78.5
    # The cupboard camera must sit inside the open entry door.
    assert page.evaluate("m.camera().position.x > leaf().position.x + 3")
    assert math.isclose(page.evaluate("object('H · cupboard hinge').rotation.y"), -math.radians(85))
    for key,travel in [('supplies',[20,0,0]),('hampers',[0,19,19]),('lights',[0,19,0]),('darks',[0,0,19]),('room',[0,0,0])]:
        view.select_option(key)
        page.evaluate('render()')
        assert page.evaluate("object('H · cupboard hinge').rotation.y")==0
        assert page.evaluate("['H · sliding supply tower','D · Lights hamper','D · Darks hamper'].map(n=>object(n).position.z)")==travel
    def drawers():
        page.evaluate('render()')
        return page.evaluate("""['H · bottom drawer','H · middle drawer','H · top drawer','D · utility drawer',
            'H · sliding supply tower','D · Lights hamper','D · Darks hamper'].map(n=>object(n).position.z)""")
    closed=[0]*7
    assert drawers()==closed
    button('Open all')
    assert view.input_value()=='allPair'
    for key in ('allPair','allSink','allEntry','allEnd','allTop'):
        view.select_option(key)
        assert drawers()==[22,15,8,10,20,19,19]
        assert page.evaluate("object('H · middle drawer · slide').position.z")==7.5
        assert page.evaluate("object('H · fitted cupboards').visible")
        assert page.evaluate("object('D · sink and tall storage').visible")==(key!='allPair')
        angles=page.evaluate("""[object('H · cupboard hinge').rotation.y,object('H · linen flap').rotation.x,
            object('D · left basin door').rotation.y,object('D · right basin door').rotation.y]""")
        assert [round(math.degrees(n)) for n in angles]==[-85,-88,-80,80]
        assert page.evaluate("m.camera().near>1")==(key in ('allPair','allSink'))
    button('Full travel')
    assert drawers()==[22,22,22,18,20,19,19]
    view.select_option('allSink')
    assert drawers()==[22,22,22,18,20,19,19]
    finish=page.get_by_label('Fleur finish', exact=True)
    textures=set()
    surfaces={
        'mist': ('H · Delft border','D · feature panel'),
        'laurel': ('H · backsplash field','D · glazed dado'),
        'oak': ('H · slab backsplash','D · travertine'),
        'ink': ('H · slab backsplash','D · marine fan arch'),
        'fig': ('H · backsplash field','D · feature panel'),
        'harbour': ('H · slab backsplash','D · travertine'),
    }
    for style in ('laurel','oak','ink','fig','harbour','mist'):
        finish.select_option(style)
        assert drawers()==[22,22,22,18,20,19,19] and view.input_value()=='allSink'
        assert page.evaluate('m.dimensions().laundry')==original
        assert page.evaluate('[m.state().items,m.state().room,m.state().finish]')==other
        assert page.evaluate("object('Laundry · 84¾ inch ceiling').material.color.getHexString()")=='e6dfcc'
        assert page.evaluate("object('Fleur · Shoji White SW 7042').visible && !object('Laundry · recessed lights').visible")
        assert page.evaluate("leaf().children.filter(o=>o.material.color.getHexString()==='e6dfcc').length")>=3
        textures.add(page.evaluate("slab().material.map.uuid"))
        for part in surfaces[style]+('H · folding return','D · tiled return'):
            assert page.evaluate('name=>!!object(name)',part), (style,part)
        assert page.evaluate("m.scene.getObjectsByProperty('name','D · tiled return').length")==2
        assert page.evaluate("object('H · lift-off service cover').position.z")==(3.0625 if style=='harbour' else 3)
        assert not page.evaluate("object('H · 36″ shirt').visible")
        for name in ('H · clean basket 1','H · clean basket 2'):
            assert page.evaluate("name=>!!object(name)",name)==(style=='harbour')
        for name in ('H · dress rail','H · 60″ dress','H · removable drip tray'):
            assert page.evaluate("name=>!!object(name)",name)==(style!='harbour')
        if style=='harbour':
            bounds=page.evaluate("""() => {
                const g=object('D · oak sink deck').geometry;
                g.computeBoundingBox();
                const b=g.boundingBox;
                return [b.min.x,b.max.x,b.min.z,b.max.z,b.max.y-b.min.y];
            }""")
            assert all(abs(v-w)<.001 for v,w in zip(bounds,[.125,56.125,.125,23.75,1.25])),bounds
            page.locator('#sizesBtn').click()
            shop=page.locator('#harbourSizes')
            shop.locator(':scope > summary').click()
            for panel in shop.locator('details summary').all():
                panel.click()
            info=shop.inner_text()
            for value in ('DV-1K022','KS1270AXBS','12¾″','12⅜″','36 7/16″','49 5/16″','5 1/16″','18⅜″'):
                assert value in info, value
            assert shop.locator('table').count()==4
            assert page.locator('#laundrySheet').evaluate('(o)=>o.scrollWidth<=o.clientWidth+1')
            shop.get_by_role('button',name='All on D',exact=True).click()
            page.wait_for_selector('#dimensions',state='detached')
            assert view.input_value()=='allSink'
    assert len(textures)==6
    assert page.evaluate("object('Fleur · 2700 K downlights').children.filter(o=>o.isSpotLight).length")==5
    floor=page.evaluate("slab().material.map.uuid")
    button('Finishes · 2700 K')
    assert page.locator('#fleurStudio').evaluate('e=>e.getBoundingClientRect().left>=0&&e.getBoundingClientRect().right<=innerWidth')
    assert page.locator('.fleurReadout strong').all_inner_texts()==['429 lx','398 lx','216 lx']
    counter=page.get_by_label('Counter backsplash',exact=True)
    sink=page.get_by_label('Sink surround',exact=True)
    assert counter.input_value()==sink.input_value()=='auto'
    counter.select_option('plain')
    assert not page.evaluate("!!object('H · folding backsplash')")
    assert page.evaluate("!!object('D · sink backsplash')")
    counter.select_option('oak')
    sink.select_option('ink')
    assert page.evaluate("!!object('H · slab backsplash') && !!object('D · marine fan arch')")
    assert drawers()==[22,22,22,18,20,19,19]
    sink.select_option('floral')
    assert not page.evaluate("!!object('D · sink backsplash')")
    button('Inkwell + Delft')
    assert finish.input_value()=='ink' and sink.input_value()==counter.input_value()=='mist'
    assert page.evaluate("!!object('H · Delft border') && !!object('D · feature panel')")
    assert page.get_by_label('Keep the blue waterjet floor').is_checked()
    button('Match all finishes')
    assert counter.input_value()==sink.input_value()=='auto'
    assert not page.get_by_label('Keep the blue waterjet floor').is_checked()
    page.get_by_label('Show shirts on the rail').check()
    assert drawers()==[22,22,22,18,20,19,19]
    assert page.evaluate("object('H · 36″ shirt').visible")
    page.get_by_label('Keep the blue waterjet floor').check()
    button('Laurel')
    assert drawers()==[22,22,22,18,20,19,19] and finish.input_value()=='laurel'
    assert page.evaluate("slab().material.map.uuid")==floor
    page.locator('#fleurTask').fill('50')
    assert page.evaluate("object('Fleur · H1').intensity")==1200
    assert page.evaluate("object('Fleur · A').intensity")==1440
    page.locator('#fleurEntry').fill('30')
    assert page.locator('.fleurReadout strong').all_inner_texts()==['214 lx','199 lx','108 lx']
    assert page.evaluate("object('Fleur · A').intensity")==720
    page.locator('#fleurTask').fill('100')
    page.locator('#fleurEntry').fill('60')
    page.get_by_label('Keep the blue waterjet floor').uncheck()
    button('Blue Mist')
    button('Close finishes')
    button('Stagger')
    assert drawers()==[22,15,8,10,20,19,19]
    button('Close all')
    assert view.input_value()=='facing' and drawers()==closed
    assert page.evaluate("m.camera().near")==1
    for wall,key in [('counter','counterTile'),('sink','sinkTile')]:
        button('Finishes · 2700 K')
        button('View '+wall)
        assert view.input_value()==key and drawers()==closed
        page.locator('#fleurStudio').wait_for(state='detached')
    for i,key in enumerate(('bottom','middle','top','utility')):
        view.select_option(key)
        expected=closed.copy()
        expected[i]=18 if key=='utility' else 22
        assert drawers()==expected
    view.select_option('basin')
    assert drawers()==closed and page.evaluate("object('D · left basin door').rotation.y<0")
    view.select_option('linen')
    assert drawers()==closed and page.evaluate("object('H · linen flap').rotation.x<0")
    assert page.evaluate("object('D · left basin door').rotation.y")==0
    view.select_option('allEntry')
    page.locator('#mode-walk').tap()
    assert drawers()==closed
    page.locator('#mode-orbit').tap()
    assert drawers()==[22,15,8,10,20,19,19]
    view.select_option('room')
    assert drawers()==closed
    assert page.evaluate("m.dimensions().laundry")==original
    button('Open board')
    page.evaluate('render()')
    assert page.evaluate("object('H · 36″ shirt').position.x")==80
    button('Stow board')
    page.evaluate('render()')
    assert page.evaluate("object('H · 36″ shirt').position.x")==58
    button('Sizes')
    sheet=page.locator('#laundrySheet').inner_text()
    assert all(t in sheet for t in ('69″ × 33.5″','H · tray to pole','2 × 12⅞″','23″ / 10″'))
    assert 'D · bay width' not in sheet
    assert '30″ × 66″' in sheet and '10″ / 76″' in sheet
    button('Close dimensions')
    view.select_option('mirror')
    page.evaluate('render()')
    assert page.evaluate("object('E · arched mirror').visible && object('E · 2700 K halo').visible")
    button('LED off')
    page.evaluate('render()')
    assert page.evaluate("!object('E · 2700 K halo').visible && !object('E · 2700 K diffuser').visible")
    button('LED on')
    page.evaluate('render()')
    assert page.evaluate("object('E · 2700 K halo').visible && object('E · 2700 K diffuser').visible")
    view.select_option('hampers')
    pick.select_option('celeste')
    assert view.input_value()=='room'
    assert page.evaluate("m.camera().getWorldDirection(m.camera().position.clone()).x") > .95
    assert view.locator('option[value="hampers"]').count()==0
    pick.select_option('fleur')
    assert page.evaluate("m.camera().fov")>128
    view.select_option('hampers')
    pick.select_option('original')
    assert view.input_value()=='room'
    page.evaluate('render()')
    assert page.evaluate("!object('D · deep basin') && !object('I · folding ironing board') && !object('E · arched mirror')")
    assert view.locator('option[value="mirror"]').count()==0
    assert page.evaluate("object('Electrolux · washer').matrixWorld.elements[14]")==166
    assert page.evaluate("slab().material.roughness")==.98
    assert page.evaluate("!object('Fleur · 2700 K downlights').visible && object('Laundry · recessed lights').visible")
    check_north_wall(page)
    assert not errors, errors
    print('Offline room meshes, door, flooring, views, dimension sheets, walk mode and laundry options passed.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--covers', action='store_true')
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'),
                                     args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        page = browser.new_page(viewport=dict(width=412,height=875),is_mobile=True,
                                has_touch=True,device_scale_factor=2.6)
        run(page, args.covers)
        browser.close()
