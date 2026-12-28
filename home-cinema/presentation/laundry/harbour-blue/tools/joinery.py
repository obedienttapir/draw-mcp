"""Fleur HB-01. Nominal parts in local wall coordinates u / depth / height.
Panel extents include banding, before joinery deductions or site scribes.
No CAD body in this schedule is a production toolpath.
"""
import json, subprocess, math, re, base64
from pathlib import Path
from collections import defaultdict, Counter
from fractions import Fraction

TOOLS=Path(__file__).resolve().parent
OUT=TOOLS.parent
ROOT=OUT.parents[2]
model=json.loads(subprocess.check_output(['node',str(TOOLS/'model.mjs')]))
S=model['issue']
H,D=S['h'],S['d']
R=model['room']
C=S['clear']
B=D['sink']
T=D['mixer']
P=S['pulls']
fronts=S['fronts']
boxes=S['boxes']
units=S['modules']
alternate=model['alternate']
parts=[]

def num(n):
    """Exact binary shop fractions, no quarter-inch truncation."""
    f=Fraction(round(abs(n)*64),64)
    if abs(float(f)-abs(n))>1e-5: return f'{n:.3f}'.rstrip('0').rstrip('.')
    i=f.numerator//f.denominator
    return ('-' if n<0 else '')+(str(i) if not f-i else (str(i)+' ' if i else '')+str(f-i))
def inch(n):return num(n)+'"'
def part(code,label,mat,x0,x1,y0,y1,z0,z1,axis,note='',kind='case'):
    dx,dy,dz=[round(v,8) for v in (x1-x0,y1-y0,z1-z0)]
    assert min(dx,dy,dz)>0, (code,label,dx,dy,dz)
    dims=[dx,dy,dz]
    thick=dims.pop('udz'.index(axis))
    seq=sum(o['id']==code for o in parts)+1
    parts.append(dict(id=code,tag=code+'-'+str(seq),label=label,mat=mat,u=x0,d=y0,z=z0,
                      width=dx,depth=dy,height=dz,t=thick,l=dims[0],w=dims[1],note=note,kind=kind,axis=axis))
def rail(code,label,mat,x0,x1,y0,y1,z,h,note='',kind='case'):
    part(code,label,mat,x0,x1,y0,y1,z,z+h,'z',note,kind)

# Gables run through. The back fits between the gables. Drawer cabinets
# receive stretchers above the moving box, instead of full sub-tops.
for u in units:
    key=u['id']
    if key=='H4':
        part('H4.1','Support end','B',101.75,102.5,1,32.75,0,39,'u','Seal bottom. Level on isolator.')
        continue
    a,b=u['from'],u['to']
    back,face=u['back'],u['back']+u['depth']
    bot,hi=u['bottom'],u['top']
    L,U=a+.75,b-.75
    for x in [a,U]:
        part(key+'.1','Through side','B',x,x+.75,back,face,bot,hi,'u','Blue outside. Band front.')
    if key=='D1':
        for z in [4.75,25]:
            part('D1.2','Service rail','M',L,U,.5,1.25,z,z+2.5,'d','Keep middle open to services.')
    else:
        part(key+'.2','Set-in back','M',L,U,back,back+(.75 if key in ['H1','H2'] else .5),bot,hi,
             'd','Transfer stud locations first.')
    rear=back+(.75 if key in ['H1','H2','D1'] else .5)
    if key=='H1':
        for level in [4.75,17.5,36,54.5,65.5,77.25]:
            fixed=level in [4.75,17.5,36,54.5,77.25]
            tol=0 if fixed else .0625
            rail('H1.3' if fixed else 'H1.4','Fixed shelf' if fixed else 'Linen shelf',
                 'Q',L+tol,U-tol,rear,22.25,level-.75,.75,
                 'Notch locally for flush light tracks.' if fixed else 'Four locking pins. Top at 65 1/2".')
        rail('H1.5','Head','M',L,U,rear,face,82.25,.75,'House lift fittings per template.')
        part('H1.6','Pivot liner','V',.5,1.25,22.75,22.875,4,76.5,'d','Flush with pivot. Fix through to side.')
    elif key=='H2':
        rail('H2.3','Head','M',L,U,rear,face,82.75,.75,'Support the upper steady guide.')
        rail('H2.4','Recessed bed','M',L,U,rear,face,2.625,.75,'Support below. Confirm drive height.')
        # Allow a system carrier to replace the full cassette as a unit.
        for y in [2.375,22.125]:
            part('H2.5','Cassette spine','M',24.625,32.375,y,y+.75,5.375,80.5,'d','Fasten both faces to one frame.','rack')
        for z in H['rackLevels']:
            rail('H2.6','Cassette tray','M',24.625,32.375,3.125,22.125,z-.75,.75,
                 'All six move together. Match carrier.','rack')
            for x in [24.625,32.125]:
                part('H2.7','Tray edge','L',x,x+.25,3.125,22.125,z,z+1.25,'u','Clear maple. Add a rail each side.','rack')
    elif key=='D1':
        rail('D1.3','Base','M',L,U,rear,face,4,.75,'Seal base and all penetrations.')
        for x in [a,B['right']+.125]:
            part('D1.4','Apron cheek','B',x,round(x+B['left']-.125-a,3),22,22.75,22.75,34.75,'d','Fit to actual apron and cradle.','trim')
        part('D1.8','Apron infill','B',B['left']-.125,B['right']+.125,22,22.75,22.75,B['bottom']-.125,'d','Trim below actual rim. Seal joint.','trim')
        for x in [2,20]:
            rail('D1.5','Loose tray','L',x,x+8.5,6,20,4.75,.5,'Lift out around trap.','tray')
            for side in [x,x+8.125]:
                part('D1.6','Tray side','L',side,side+.375,6,20,5.25,7.25,'u','Ease edges.','tray')
            for y in [6,19.625]:
                part('D1.7','Tray end','L',x+.375,x+8.125,y,y+.375,5.25,7.25,'d','Seal edges.','tray')
    else:
        rail(key+'.3','Bottom','M',L,U,rear,face,4,.75,'Band front.')
        for v in [rear,face-3]:
            rail(key+'.4','Top tie','M',L,U,v,v+3,hi-.75,.75,'Slot front fixing for oak movement.')
        if key=='D2':
            part('D2.5','Bin divider','M',42.5,43.25,1,21.875,4.75,27.875,'u','Centre at 42 7/8".')
            rail('D2.6','Divider tie','M',30.75,55,1,21.875,27.875,.75,'Leave a full-width opening above.')
    # Separate marine plywood ladder bases. The tower shares its base with
    # the supply rack. Keep the lowered carrier between the ladder stringers.
    if key!='H2':
        br=24.25 if key=='H1' else b
        bb=u['face']-3
        for y in [back,bb-1]:
            part(key+'.T','Plinth rail','W',a,br,y,y+.75,0,4,'d','Seal and shim at bearing points.','plinth')
        for x in [a,br-.75]+([32.75] if key=='H1' else []):
            part(key+'.R','Plinth crosspiece','W',x,x+.75,back+.75,bb-1,0,4,'u','Scribe from floor high point.','plinth')
        part(key+'.K','Removable kick','K',a,br,bb-.25,bb,0,4,'d','Recess 3" behind face plane.','plinth')
# H2 carrier drops through the shared rear/front rail: use a lowered, level
# bearing block under its centre bed, with full-height rails only at the edges.
for y in [.5,19.625]:
    part('H2.T','Lowered support','W',24.25,32.75,y,y+.75,0,2.625,'d','Bed bears on blocking to floor.','plinth')
    part('H2.R','Plinth end','W',32.75,33.5,y,y+.75,0,4,'u','Below right gable.','plinth')
# Floor plinth on the supply side carries a continuous centre web.
part('H2.K','Lower kick','K',24.25,32.75,20.375,20.625,0,2.625,'d','Finish exposed carrier edge black.','plinth')
part('H2.J','Kick end','K',32.75,33.5,20.375,20.625,0,4,'d','Flush with H1 kick.','plinth')
part('H2.W','Centre bearer','W',28.125,28.875,1.25,19.625,0,2.625,'u','Close gap under slide.','plinth')
for code,u0,u1,depth,lo,hi,label in [
    ('H1.S',0,.5,22.875,4,83,'Entry scribe'),('H4.S',102.5,103,32.75,0,39,'Return scribe'),
    ('D1.S',0,.5,22.75,4,34.75,'Left scribe'),('D2.S',55.75,56.25,22.75,4,34.75,'Right scribe')]:
    part(code,label,'B',u0,u1,depth-.75,depth,lo,hi,'d','Rip from 2" stock after fitting.','trim')
part('H1.C','Crown fascia','B',0,33.5,23,23.75,83,84.25,'d','Ease leading edge. Clear lift arc.','trim')
part('H1.F','Ceiling scribe','B',0,33.5,22.875,23.625,84.25,84.75,'d','Rip from 2" stock at low point.','trim')
part('H3.P','Plinth return','K',33.25,33.5,20.625,29.25,0,4,'u','Finish visible H3 end.','plinth')
# Removable side mount boxes, complete bottom under four sides.
for box in boxes:
    key=box['id'];drawer=key.startswith('H')
    u=box['x']-box['width']/2
    v=(32.5 if drawer else 22.75)-.75
    w,l,z,h=box['width'],box['depth'],box['bottom'],box['height']
    common='D2h' if key in ('D2a','D2b') else key
    def boxbit(ref,label,x1,x2,y1,y2,z1,z2,axis):
        part(common+'.'+ref,label,'L',x1,x2,y1,y2,z1,z2,axis,
             'For both hamper boxes.' if common=='D2h' else 'Nominal. Check actual side space.','box')
    boxbit('B','Box bottom',u,u+w,v-l,v,z,z+.5,'z')
    for y in [v-l,v-.5]: boxbit('E','Box end',u+.5,u+w-.5,y,y+.5,z+.5,z+h,'d')
    for x in [u,u+w-.5]: boxbit('S','Box side',x,x+.5,v-l,v,z+.5,z+h,'u')
# Overlay fronts.
for f in fronts:
    u=next(v for v in units if v['id']==f['id'][:2])
    y=u['face']
    part(f['id'],f['label'],'F',f['a']+.0625,f['b']-.0625,y-.75,y,
         f['lo']+.0625,f['hi']-.0625,'d','Verify hardware before machining.','front')
# The deck spans the fillers on D. The H notch and sink opening are removed
# from single blanks in the CAD and shown separately on the drawings.
rail('H.CT','Folding top','O',33.625,102.5,.125,33.5,39,1.25,'Template five edges and rear notch.','oak')
rail('D.CT','Sink top','O',.125,56.125,.125,23.75,34.75,1.25,'Trace DV-1K022 after apron is set.','oak')
for i,(a,b) in enumerate([(33.625,41),(61,102.5)]):
    part('H.U'+str(i+1),'Oak upstand','O',a,b,.125,.75,40.25,42.75,'d','Seal against tile.','oak')
rail('H.L','Loose lid','O',41.0625,60.9375,.625,5.5,42.125,.625,'Lift off front and lid as one.','oak')
part('H.A','Hatch apron','O',41.0625,60.9375,5,5.5,40.3125,42.125,'d','Attach to lid. No fixed screw.','oak')
for x in [41.0625,60.4375]:
    part('H.E','Hatch cheek','O',x,x+.5,.625,5,40.3125,42.125,'u','Rest on clips outside service zone.','oak')
rail('D.N','Oak sill','O',4.125,26.875,-10.75,.5,40,.625,'Slope to sink. Seal edges.','oak')
for z in [57,70]:
    rail('D.S','Niche shelf','O',4.125,26.875,-10.75,-.375,z,.875,'Conceal wiring. Light at front.','oak')
# Shoji White light pelmet and existing opening trims, sized for pricing.
part('H.V1','Light valance','S',33.5,102.5,2.75,3.5,82.25,84.75,'d','Scribe at ceiling. Access from below.','trim')
rail('H.V2','Light soffit','S',33.5,102.5,.125,2.75,82.25,.75,'Recess channel. Keep lens accessible.','trim')
for x in [2.875,27]:
    part('D.J','Casing leg','S',x,x+1.125,0,.5,40,82,'d','Verify existing opening. Return tiny bead.','trim')
for z in [39,82]:
    part('D.C','Casing rail','S',2.875,28.125,0,.5,z,z+1,'d','Scribe at nib. Seal ends at sill.','trim')

def rollup():
    result={}
    for q in parts:
        k=q['id']
        if k not in result: result[k]={**q,'qty':0}
        assert all(abs(result[k][v]-q[v])<1e-7 for v in ('l','w','t')),k
        assert all(result[k][v]==q[v] for v in ('mat','kind','axis')),k
        result[k]['qty']+=1
    return list(result.values())

def check():
    overlaps=[]
    for i,a in enumerate(parts):
        for b in parts[:i]:
            if a['id'][0]!=b['id'][0]: continue
            def span(k,j): return min(a[k]+a[j],b[k]+b[j])-max(a[k],b[k])
            delta=[span(*t) for t in [('u','width'),('d','depth'),('z','height')]]
            if min(delta)>1e-7:overlaps.append((a['tag'],b['tag'],delta))
    return overlaps
if __name__=='__main__':
    print(len(parts),len(rollup()),'overlaps',check())
