"""Export the closed HB-01 timber assembly in mm. No toolpaths or drill holes."""
import cadquery as cq
from cadquery import Vector as V
from joinery import *
from verify import verify

def location(w,x,y,z):
    return (x,97-y,z) if w=='H' else (127.5-x,y,z)
def vector(w,*p):
    return V(*(i*25.4 for i in location(w,*p)))
def block(w,x,y,z,a,b,c):
    p=vector(w,x,y,z)
    q=vector(w,x+a,y+b,z+c)
    return cq.Solid.makeBox(a*25.4,b*25.4,c*25.4,V(min(p.x,q.x),min(p.y,q.y),min(p.z,q.z)))
def tube(w,start,end,r):
    s=vector(w,*start)
    t=vector(w,*end).sub(s)
    return cq.Solid.makeCylinder(r*25.4,t.Length,s,t.normalized())

def fixture_solids():
    """Coordination envelopes above the deck. Do not cut a drilling pattern."""
    hot,axis,cold,spray=T['holes']
    d,z=T['depth'],D['top']
    def post(u,a,b,r):
        return tube('D',[u,d,z+a],[u,d,z+b],r)
    bridge=post(axis,0,.64,1.0625).fuse(post(axis,.5,10.25,.55))
    bridge=bridge.fuse(tube('D',[hot,d,z+2.7],[cold,d,z+2.7],.4))
    for u in (hot,cold):
        spindle=post(u,0,.64,1.0625).fuse(post(u,.5,4,.61),post(u,3.8,5.85,.32))
        h=z+5.4375
        for x,y in ((T['handle']/2,0),(0,T['handle']/2)):
            spindle=spindle.fuse(tube('D',[u-x,d-y,h],[u+x,d+y,h],.21))
        bridge=bridge.fuse(spindle)
    # Smooth bend in the YZ plane, tangent to both end segments.
    from cadquery import Edge, Wire, Plane, Workplane
    def point(y,h):return vector('D',axis,d+y,z+h)
    a,b=point(0,9.5),point(2.65,9.5)
    e,f=point(T['reach'],11.45),point(T['reach'],T['clearance'])
    curve=Edge.makeSpline([b,point(4.5,10.6),point(7.45,T['height']-.39),e],
        tangents=(V(0,1,0),V(0,0,-1)))
    rail=Wire.assembleEdges([Edge.makeLine(a,b),curve,Edge.makeLine(e,f)])
    neck=Workplane(Plane(origin=a,normal=V(0,1,0))).circle(.38*25.4).sweep(rail).val()
    bridge=bridge.fuse(neck,tube('D',[axis,d+T['reach'],z+10],[axis,d+T['reach'],z+10.5],.59))
    wand=post(spray,0,.55,1).fuse(post(spray,.5,T['sprayHeight']-.4,.46))
    yh=z+T['sprayHeight']-.55
    wand=wand.fuse(tube('D',[spray,d-.56,yh],[spray,d+.66,yh],.55))
    return bridge,wand

def basket(w,x,d,z,width,depth,height):
    """Rim and grips stay within the specified maximum outside sizes."""
    a=x-width/2
    b=block(w,a,d,z,width,depth,height)
    b=b.fillet(12,b.edges('|Z').Edges())
    b=b.cut(block(w,a+.29,d+.29,z+.25,width-.58,depth-.58,height))
    return b.cut(block(w,x-2.55,d-.25,z+height-3.75,5.1,depth+.5,2.25))

def buildStep():
    verify()
    palette=dict(B='#50788e',F='#50788e',V='#50788e',K='#213843',W='#a98c62',L='#e8c99d',M='#f0d8ac',O='#c4925b',
                 X='#232628',A='#aebbc1',T='#eee9d9',G='#6e8c9f',S='#eee8dc',Q='#d4ad76')
    def swatch(mat):
        h=palette[mat]
        return cq.Color(*(int(h[i:i+2],16)/255 for i in [1,3,5]))
    layers={}
    count=0
    def put(key,tag,body,mat):
        nonlocal count
        if key not in layers:layers[key]=cq.Assembly(name=key)
        assert body.isValid() and len(body.Solids())==1,tag
        layers[key].add(body,color=swatch(mat),name=tag)
        count+=1
    for p in parts:
        id=p['id']
        w=id[0]
        a,d,z=p['u'],p['d'],p['z']
        x,y,h=p['width'],p['depth'],p['height']
        body=block(w,a,d,z,x,y,h)
        if p['kind']=='front':
            # 3/16 recessed field. The fine bead and eased edges are omitted.
            t=2.125
            body=body.cut(block(w,a+t,d+y-.1875,z+t,x-2*t,.25,h-2*t))
        if id=='H.CT':
            body=body.cut(block(w,41,0,38,20,5.5,3))
        if id=='D.CT':
            body=body.cut(block(w,B['openingLeft'],B['openingBack'],34,B['cutW'],20,3))
        put(w+'-'+p['kind'].title(),p['tag'],body,p['mat'])
    for f in fronts:
        if not f['cc']:continue
        u,z=f['u'],f['v']
        q=next(p for p in parts if p['id']==f['id'])
        face=q['d']+q['depth']
        vert=f['axis']=='V'
        # Feet meet the recessed panel for centred H3 pulls. Provide a
        # colour-matched backing pad in the recess to keep projection fixed.
        footing=face-.1875 if f['id'].startswith('H3') else face
        w=f['id'][0]
        def handle(offset,start,end,long,wide):
            a,b=(wide,long) if vert else (long,wide)
            return block(w,u-a/2+(0 if vert else offset),start,z-b/2+(offset if vert else 0),a,end-start,b)
        pull=handle(0,face+.9375,face+1.375,f['cc']+.375,.5)
        for sign in [-1,1]:
            pull=pull.fuse(handle(sign*f['cc']/2,footing,face+.9375,.375,.5))
        put('Pulls',f['id']+'-bar',pull,'X')
    # Nominal hardware envelopes only. The moving width is the measured
    # cabinet opening less a 1/2" allowance each side.
    for q in boxes:
        k=q['id']
        for sign,label in [(-1,'L'),(1,'R')]:
            d=31.75 if k[0]=='H' else 22
            put('Guides',k+'-'+label,block(k[0],q['x']+sign*(q['width']/2+.25)-.25,d-q['depth'],q['runner']-.895,
             .5,q['depth'],1.79),'A')
    for w,u,b,d,z in [('H',47,100,17,80.25),('D',.2,56.05,16,78.5)]:
        put('Rails',w+'-bar',tube(w,[u,d,z],[b,d,z],.5625),'X')
    for i,u in enumerate([47,100]):
        put('Rails','H-drop-'+str(i),tube('H',[u,17,80.8125],[u,17,84.75],.25),'X')
    # Neutral clearance proxies. Keep these in a separate assembly.
    for k,u in [('Washer',H['washer']),('Dryer',H['dryer'])]:
        put('Reference-only',k,block('H',u-13.5,0,0,27,35.5,38),'A')
    put('Reference-only','Board-folded',block('H',35.125,9,41.5,1.25,14,39),'G')
    for i,z in enumerate(H['shelves'][1:3]):
        put('Reference-only','G11-clean-'+str(i+1),basket('H',H['basketAxis'],3,z,16,19,12),'O')
    for q in boxes:
        if q['id'] not in ('D2a','D2b'):continue
        x,z=q['x'],q['bottom']+.5
        put('Reference-only',q['id']+'-G12',basket('D',x,5.375,z,9,16,17.5),'G')
        put('Reference-only',q['id']+'-stop',block('D',x-4.5,2.5,z,9,2.875,1.25),'M')
    for kind,shape in zip(('bridge','spray'),fixture_solids()):
        put('Reference-only',T['model']+'-'+kind,shape,'X')
    # Perch bowl, fluted apron facing the aisle. The casting is nominal.
    bowl=block('D',B['left'],B['back'],B['bottom'],B['width'],B['depth'],B['height'])
    bowl=bowl.fillet(19,bowl.edges('|Z').Edges())
    void=block('D',B['centre']-B['bowlW']/2,B['axisD']-B['bowlD']/2,B['rim']-B['bowlH'],B['bowlW'],B['bowlD'],12)
    void=void.fillet(25,void.edges('|Z').Edges())
    bowl=bowl.cut(void).cut(tube('D',[B['centre'],B['axisD'],24],[B['centre'],B['axisD'],27],1.765))
    for j in range(-5,6):
        u=B['centre']+j*1.85
        bowl=bowl.cut(tube('D',[u,24.475,24.55],[u,24.475,33.6],.415))
    put('Reference-only','DV-1K022',bowl,'T')
    for i,x in enumerate([1.25,25.75]):
        put('Reference-only','Bearing-'+str(i+1),block('D',x,6.6,B['bottom']-1.5,3.5,15.05,1.5),'A')
    assy=cq.Assembly(name='Fleur-Harbour-Blue-HB-01')
    for layer in layers.values():assy.add(layer)
    file=OUT/'Fleur-Cabinets.step'
    assy.export(str(file))
    imported=cq.importers.importStep(str(file)).val()
    assert imported.isValid() and len(imported.Solids())==count
    # A bounding box can overlap the empty part of the apron or the pull.
    # Resolve candidate pairs with a real Boolean check on the STEP import.
    solids=imported.Solids()
    bounds=[o.BoundingBox() for o in solids]
    checked=0
    for i,a in enumerate(bounds):
        for j,b in enumerate(bounds[:i]):
            if any(min(getattr(o,axis+'max') for o in (a,b))-
                   max(getattr(o,axis+'min') for o in (a,b))<1e-4 for axis in 'xyz'):
                continue
            checked+=1
            overlap=solids[i].intersect(solids[j]).Volume()
            assert overlap<.001,(i,j,overlap,solids[i].Center(),solids[j].Center())
    print(f'No solid clashes. {checked} candidate pairs checked by intersection.')
    print(f'{count} solids, {len(layers)} groups. Valid round trip. Length unit mm.')
if __name__=='__main__':buildStep()
