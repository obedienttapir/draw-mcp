"""Motion and schedule checks for the HB-01 pricing model. Inches throughout.
These are nominal rectangular envelopes, not measured hardware certification."""
from joinery import *
from shapely.geometry import box, Point
from shapely.affinity import rotate, translate
from math import cos,sin,radians

def verify():
    assert not check(),check()
    assert sum(q['qty'] for q in rollup())==len(parts)
    assert model['palette']['id']=='harbour' and model['model']['carry']
    assert R['edges']==dict(A=5.5,B=71.25,C=24.5,D=56.25,E=62.75,F=24.5,G=34.25,H=103,I=37)
    assert S['gap']==.125 and P=={'short':5.0625,'long':6.3125,'projection':1.375}
    assert D['width']==56.25 and alternate['d']['width']==55.5
    F={f['id']:f for f in fronts}
    for issue in [S,alternate]:
        byID={f['id']:f for f in issue['fronts']}
        for f in issue['fronts']:
            w,h=f['width'],f['height']
            assert f['b']-f['a']==w+.125 and f['hi']-f['lo']==h+.125
            if f['axis']:
                x,y=f['dx'],f['dy']
                assert (x+.0625+f['a'],y+.0625+f['lo'])==(f['u'],f['v'])
                span=f['cc']/2+.1875
                a,b=(span,.25) if f['axis']=='H' else (.25,span)
                assert min(x-a,w-x-a,y-b,h-y-b)>.25
        assert sum(f['cc']==P['short'] for f in byID.values())==4
        assert sum(f['cc']==P['long'] for f in byID.values())==7
        assert (issue['d']['width']-30.5)/2==issue['d']['pitch']
        for q in issue['boxes']:
            assert q['width']+1==q['opening']
            assert abs(q['x']-byID[q['id']]['u'])==(.1875 if q['id'] in ('D2a','D2b') else 0)
            if q['id'] in ('D2a','D2b'):
                assert q['width']-1>=9.375
    assert [b['width'] for b in alternate['boxes'][3:]]==[10.375,10.375,22.5]
    assert H['washer']-13.5-H['baseEnd']==H['dryer']-H['washer']-27==101.75-H['dryer']-13.5==1
    assert H['top']-S['oak']-R['unitHeight']==1
    assert C==dict(drawers=16.625,rack=27.5,closed=37.75,apron=37.25,bins=18.375,utility=19.375)
    assert B['model']=='DV-1K022' and B['width']==23.82 and B['depth']==17.91
    assert B['centre']==D['tap'] and B['rim']==D['top']-S['oak']
    assert max(B['minimumBase'],B['width']+3)<=units[4]['width']
    assert B['front']==D['depth']+.5 and B['openingBack']==6.92
    assert round(B['openingLeft']-.125,3)==3.8 and B['cutW']==22.65
    # KS1270AXBS cross handles, side spray and escutcheons. The sill
    # projects 1/2". These are envelope tests, not a drill pattern.
    hot,axis,cold,spray=T['holes']
    assert cold-hot==8 and axis==(hot+cold)/2==B['centre']
    assert T['depth']-T['handle']/2>.5 and spray-1>cold+T['handle']/2
    assert T['depth']+1.0625<B['back'] and T['depth']-1.0625>1.25
    assert T['depth']+T['reach']==12.0625 and D['top']+T['height']<57
    # Open box interior from d21.5 to 40.5. Front-mounted bins with
    # a rear spacer can be lifted straight past the closed utility bar.
    bin_back=22+19-20+.5+2.875
    assert bin_back-22.75-P['projection']==.25 and 40.5-bin_back-16==.125
    # H1 pivot is at the rear corner of the closed leaf. The folding leaf
    # returns through the opposite angle. Use the actual bar width.
    entry=Point(0,67).buffer(30,quad_segs=100)
    a,b=H['post'],H['fold']
    for i in range(341):
        r=i/4
        def folded(v):
            return rotate(rotate(v,-2*r,(b,22.875)),r,(a,22.875))
        cold=box(23.5625,22.875,33.4375,23.625)
        leaf1=rotate(box(a+.0625,22.875,b-.0625,23.625),r,(a,22.875))
        leaf2=folded(box(b+.0625,22.875,23.4375,23.625))
        u=F['H1b']['u']
        bar=folded(box(u-.25,23.625,u+.25,25))
        assert not leaf1.intersects(leaf2)
        for obj in (bar,leaf1,leaf2):
            assert obj.bounds[0]>.5 and obj.bounds[1]>=22.875-1e-8
            assert not obj.intersects(cold) and not obj.intersects(entry)
    carry=box(H['basketAxis']-8,3,H['basketAxis']+8,48)
    space=min(e.distance(carry) for e in [bar,leaf1,leaf2])
    assert space>.625 and 22.75-carry.bounds[2]>=.875
    assert all(b-a-.75==17.75 for a,b in [(17.5,36),(36,54.5)])
    # Opposed apron doors swing around the forward edges. Hinge mechanics
    # must be submitted. The E return and D2 face limit the opening.
    for i in range(321):
        for sign,key,axis in [(1,'D1a',.5),(-1,'D1b',30)]:
            o=F[key]
            for geom in [box(o['a']+.0625,22,o['b']-.0625,22.75),box(o['u']-.25,22.75,o['u']+.25,24.125)]:
                obj=rotate(geom,i/4*sign,(axis,22.75))
                assert obj.bounds[0]>0 and obj.bounds[2]<30.0625
                assert obj.bounds[3]<97-35.5
    # Top lift, including outermost underside of the pull, versus ceiling.
    flap=rotate(box(23.625,78,25,78.5),88,(23.625,83))
    head=R['ceiling']-flap.bounds[3]
    assert head>.5
    # The tower and the H3 drawer banks must clear the main door leaf.
    assert not box(23.5625,23,33.4375,45).intersects(entry)
    assert not box(33.5625,30,44.6875,55.875).intersects(entry)
    assert H['rail'][2]-H['top']==40
    print(f"{len(parts)} parts, {len(rollup())} stock rows, {len(fronts)} fronts and {len(boxes)} boxes. No closed overlaps.")
    print(f"Nominal moving envelopes clear. H1b to basket {space:.3f} in, H1c bar to ceiling {head:.3f} in.")
if __name__=='__main__':verify()
