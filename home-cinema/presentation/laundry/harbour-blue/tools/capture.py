"""Capture the selected design from the shipped offline planner, without chrome.
Use --proof for low-resolution previews. Numeric arguments select views.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,os,sys,shutil,time
from PIL import Image
from joinery import OUT,ROOT
dest=Path(os.environ.get('HB_RENDER_DIR',OUT/'4K'))
dest.mkdir(parents=True,exist_ok=True)
high='--proof' not in sys.argv
only=[int(v) for v in sys.argv[1:] if v.isnumeric()]
pair=[-80,41,179.5,0,41,179.5,69]
D=[95,40.3,224.1,-41,40.3,224.1,43.2]
shots={
 1:('room',pair,43.5),2:('allPair',pair,43.5),3:('facing',D,100.7,1),4:('allSink',D,100.7,1),
 5:('room',[-21,52,127,-11,39,195,69],7),6:('allEntry',[-21,52,127,-11,39,195,69],7),
 11:('cupboard',pair,43.5),12:('cupboard',[-49,43,142,0,43,135.5,77],17,1),
 13:('linen',None,1),14:('supplies',[-46,45,191,-4,43,150,82],13,1),15:('drawers',None,1),
 19:('basin',None,1),20:('utility',None,1),23:('hampers',None,1),
 26:('ironing',[-44,54,207,7,52,184,56],18),
 27:('counterTile',None,1),28:('sinkTile',None,1),
 34:('room',[-121,52,188,0,52,177,37],96),35:('allPair',[-35,53,195,-5,39,154,79],7,1),
 36:('sinkTile',[-12,52,217,-56,47,235,42],3),
 38:('room',[-19,57,178,-22,1,220,57],3,1),
 40:('facing',[-10,47,204,-56,50,231,59],3,1),
 41:('cupboard',[-44,42,137,5,42,137,68],15,1),
 42:('mirror',None,1,1),
 46:('facing',[-3,57,217,-48,32,232,49],2),
 47:('facing',[-5,45,236,-50,35,233,50],2),
 48:('room',[-76,44,176,0,42,182,59],40)
}
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--use-gl=angle','--use-angle=gl-egl','--disable-dev-shm-usage','--ignore-gpu-blocklist','--enable-webgl','--disable-features=Vulkan'])
    p=b.new_page(viewport=dict(width=960,height=540),device_scale_factor=1)
    p.set_default_timeout(120000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('http://localhost/planner.html*',lambda route:route.fulfill(content_type='text/html',path=str(ROOT/'index.html')))
    p.goto('http://localhost/planner.html#harbour')
    p.wait_for_function('window.__cinema && __cinema.frames()>0 && __cinema.idle()')
    p.evaluate("window.m=__cinema;m.pause(true);m.setQuality('high');m.pixelRatio(1)")
    for k,shot in sorted(shots.items(),key=lambda o:len(o[1])):
        if only and k not in only:continue
        t=time.time()
        view,pose,near=shot[:3]
        port=len(shot)>3
        w,h=(540,960) if port else (960,540)
        p.evaluate('m.pixelRatio(.5)')
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_function('w=>innerWidth===w',arg=w)
        p.evaluate("""k=>{
            m.state().ironingOpen=k===26;
            m.state().fleurShirts=k===11||k===26;
            m.state().mirrorLed=true;
            (m.state().basementDoors??={})[5]=k===5||k===6;
        }""",k)
        p.get_by_label('Laundry view',exact=True).select_option(view)
        html=p.evaluate("""({q,pose,near})=>{
            m.pixelRatio(q);
            const cam=m.camera();
            cam.clearViewOffset();
            if(pose){
              const [x,y,z,u,v,w,fov]=pose;
              cam.position.set(x,y,z);cam.up.set(0,1,0);cam.lookAt(u,v,w);cam.fov=fov;
            }
            Object.defineProperty(cam,'near',{get:()=>near,set:()=>{},configurable:true});
            cam.updateProjectionMatrix();cam.updateMatrixWorld();
            let pic=m.capture('image/jpeg',.966);
            Object.defineProperty(cam,'near',{value:1,writable:true,configurable:true});
            return pic.split(',')[1];
        }""",dict(q=4 if high else .75,pose=pose,near=near))
        assert not errors,errors
        f=dest/f'{k:02d}.jpg'
        f.write_bytes(base64.b64decode(html))
        size=Image.open(f).size
        if high:assert size==(w*4,h*4),size
        print(f.name,size,round(time.time()-t,1),flush=True)
    b.close()
