"""Common vector geometry for the dimensioned PDF plates and layered DXF.

Local drawing space is in real inches with y up. All dimensions refer to
finished surfaces. The text style is selected by the PDF or CAD adapter.
"""
from joinery import *
from math import cos,sin,radians,atan2,hypot,pi
from itertools import pairwise
from dataclasses import dataclass,field

INK='#152F3A'; BLUE='#50788E'; LIGHT='#DFEAF0'; DARK='#315569'
PALE='#F2F5F4'; WHITE='#FFFFFF'; BONE='#FAF8F4'; EGGSHELL='#F4EFE6'
OAK='#D7A976'; OAK_L='#EEDBC1'; OAK_D='#935B29'; MAPLE='#F3E6CF'
GOLD='#96612F'; GREY='#526B77'; GRID='#CBD6D5'; HOLD='#985026'
GLASS='#B4CDD1'; SEA='#377873'; MINT='#DCEDEA'; CHARCOAL='#242C30'
OPAL='#EEF3F4'; CLAY='#FAEEE2'; STONE='#E9E1D5'

@dataclass
class View:
    id:str
    title:str
    denom:int=12
    ops:list=field(default_factory=list)
    def __post_init__(self):self.s=72/self.denom
    def line(self,x,y,xx,yy,c=INK,t=.7,layer='JOINERY',dash=False):
        self.path([(x,y),(xx,yy)],c,t,None,layer,dash)
    def path(self,pts,c=INK,t=.7,fill=None,layer='JOINERY',dash=False):
        self.ops.append(('path',pts,c,t,fill,layer,dash))
    def rect(self,x,y,w,h,fill=None,c=INK,t=.7,layer='JOINERY',dash=False):
        self.path([(x,y),(x+w,y),(x+w,y+h),(x,y+h),(x,y)],c,t,fill,layer,dash)
    def circle(self,x,y,r,fill=None,c=INK,t=.7,layer='JOINERY'):
        self.ops.append(('circle',(x,y,r),c,t,fill,layer,False))
    def arc(self,x,y,r,start,end,c=GOLD,t=.8,layer='TRAVEL',dash=True):
        self.path([(x+r*cos(radians(start+i*(end-start)/60)),y+r*sin(radians(start+i*(end-start)/60))) for i in range(61)],c,t,None,layer,dash)
    def text(self,x,y,txt,pt=9,c=INK,b=True,deg=0,align='mid',bg=None,layer='NOTES'):
        size=pt/self.s
        self.ops.append(('text',(x,y),str(txt),size,c,b,deg,align,bg,layer))
    def dim(self,a,b,base,out,txt=None,v=False,c=DARK,pt=9.5):
        """Chain dimension endpoints a,b. Output offset is an absolute ordinate."""
        n=1/self.s
        s=1 if out>=base else -1
        def ln(x,y,X,Y,t=.45):
            if v:self.line(y,x,Y,X,c,t,'DIMENSIONS')
            else:self.line(x,y,X,Y,c,t,'DIMENSIONS')
        for x in [a,b]:
            ln(x,base+s*n*2,x,out+s*n*4,.38)
            ln(x-n*2.6,out-n*2.6,x+n*2.6,out+n*2.6,.9)
        ln(a,out,b,out,.55)
        m=(a+b)/2
        self.text(*( (out,m) if v else (m,out) ),txt or inch(abs(b-a)),pt,c,True,90 if v else 0,bg=WHITE,layer='DIMENSIONS')
    def leader(self,x,y,X,Y,txt,align='left',c=GOLD,pt=9):
        z=1 if align=='left' else -1
        self.line(x,y,X-z*5/self.s,Y,c,.62,'NOTES')
        self.circle(x,y,1.38/self.s,c,None,0,'NOTES')
        self.text(X,Y,txt,pt,c,True,0,align,WHITE)
    def center(self,x,y,r,colour=GOLD):
        for dx,dy in [(r,0),(0,r)]:self.line(x-dx,y-dy,x+dx,y+dy,colour,.65,'CENTRES')
    def ribs(self,a,b,y,z,fill=EGGSHELL,step=1.125,c=STONE):
        self.rect(a,y,b-a,z-y,fill,GRID,.4,'FINISHES')
        for j in range(1,int((b-a)/step)+1):
            u=a+step*(j-.5)
            self.line(u,y,u,z,c,.45,'FINISHES')
    def bar(self,u,z,cc,vert=False,c=CHARCOAL,holes=False):
        dx,dy=(0,cc/2) if vert else (cc/2,0)
        if not holes:self.line(u-dx,z-dy,u+dx,z+dy,c,max(2,self.s*.5),'PULLS')
        for sign in [-1,1]:
            x,y=u+sign*dx,z+sign*dy
            self.circle(x,y,.1875,WHITE if holes else c,c,.5,'PULLS')
            if holes:self.center(x,y,.47)
    def front(self,p,label=True,blue=True):
        a,z=p['a']+.0625,p['lo']+.0625
        w,h=p['width'],p['height']
        self.rect(a,z,w,h,BLUE if blue else OPAL,INK,.7,'FRONTS')
        self.rect(a+2.125,z+2.125,w-4.25,h-4.25,'#456D83' if blue else WHITE,DARK,.6,'FRONTS')
        self.line(a+2.125,z+2.125,a+w-2.125,z+2.125,'#95B1BD',.46,'FRONTS')
        if p['cc']:self.bar(p['u'],p['v'],p['cc'],p['axis']=='V')
        if label:
            yy=z+h*.49
            if p['id'].startswith('H3'): yy=z+h*.225
            elif p['id']=='H1c': yy=z+h*.65
            elif p['id']=='D2c': yy=z+h*.34
            self.text(a+w/2,yy,p['id'],8.7,WHITE if blue else DARK)
    def stud(self,x,y,r=.85):
        self.circle(x,y,r,WHITE,INK,.7,'LIGHTS')
        self.center(x,y,r*.68)
    def floor(self,w,hi=84.75):
        self.rect(0,0,w,hi,BONE,GRID,.47,'WALLS')
        self.line(-1,0,w+1,0,INK,1.6,'WALLS')
        self.line(-1,hi,w+1,hi,INK,1.3,'WALLS')

def plan(opened=False,ceiling=False):
    k='X1' if ceiling else ('A2' if opened else 'A1')
    v=View(k,('Services overhead' if ceiling else ('Operating envelopes' if opened else 'Room and station plan')),15)
    # H orientation at top, D station zero at bottom right looking towards D.
    outline=[(z-R['near'],x-R['end']) for x,z in R['outline']]
    points=outline[::-1]
    v.path(points+[points[0]],GRID,.5,BONE,'WALLS')
    if not ceiling:v.rect(100.5,-11.25,23,11.25,LIGHT,DARK,.8,'WALLS',True)
    v.rect(.5,73.375,33,23.625,LIGHT,DARK,.7)
    v.line(23.5,73.375,23.5,97,DARK,.7)
    v.rect(33.5,63.5,69,33.5,EGGSHELL,OAK_D,.8,'OAK')
    v.rect(71.375,0,56,23.75,EGGSHELL,OAK_D,.8,'OAK')
    v.rect(127.5-B['right'],B['back'],B['width'],B['depth'],WHITE,DARK,.8,'FIXTURES')
    v.rect(112.25-B['bowlW']/2,B['axisD']-B['bowlD']/2,B['bowlW'],B['bowlD'],OPAL,DARK,.4,'FIXTURES')
    v.circle(112.25,B['axisD'],1.765,WHITE,DARK,.6,'FIXTURES')
    v.line(97.5,0,97.5,23.75,DARK,.55,'HIDDEN',True)
    for i,u in enumerate([H['washer'],H['dryer']]):
        v.rect(u-13.5,61.5,27,35.5,None,DARK,.75,'APPLIANCES',True)
        if not ceiling:
            v.rect(u-9.25,61.5,18.5,2,DARK,DARK,.6,'APPLIANCES')
            v.text(u,71 if opened else 76,['WASHER','DRYER'][i],9.6,DARK)
    if not ceiling:
        v.rect(126,28.25,1.5,30,GLASS,DARK,.7,'FIXTURES')
        v.rect(41,91.5,20,5.5,OAK_L,OAK_D,.7,'OAK')
        v.text(51,94.2,'HATCH',8.5,GOLD)
        v.text(12,82,'H1',11,DARK)
        v.text(28.5,82,'H2',11,DARK)
        v.text(39,76,'H3',11,DARK)
        v.text(84.5,12,'D2',11,DARK)
        v.text(112,19.5,'D1',10,DARK)
        v.text(112,-5.5,'RECESS',9,DARK)
    v.path(outline,INK,2,None,'WALLS')
    v.line(0,30,30,30,INK,2,'DOORS')
    v.arc(0,30,30,0,90,GOLD)
    v.circle(0,30,.48,WHITE,INK,.8,'DOORS')
    if opened:
        for a,b,y,h,caption in [(23.5,33.5,53.375,20,'20"'),(33.5,44.75,42.5,22,'22"'),(71.75,84.625,22.75,19,'19"'),(84.625,97.5,22.75,19,'19"')]:
            v.rect(a,y,b-a,h,MINT,SEA,.75,'TRAVEL',True)
            v.text((a+b)/2,y+h/2,caption,10,SEA)
            v.line((a+b)/2-1.9,y+h+1.375 if a>70 else y-1.375,(a+b)/2+1.9,y+h+1.375 if a>70 else y-1.375,INK,1.8,'TRAVEL')
        v.arc(1.25,74.125,11.125,-90,0)
        v.path([(1.25,74.125),(2.22,63.04),(3.19,74.125)],DARK,2.1,None,'TRAVEL')
        v.rect(5.875,54,16,19,None,SEA,.85,'TRAVEL',True)
        v.text(13.875,63.5,'LIFT',8.3,SEA)
        for x,ang in [(97.5,0),(127,100)]:
            v.arc(x,22.75,14.75,ang,ang+80)
            t=radians(80 if ang==0 else 100)
            v.line(x,22.75,x+14.75*cos(t),22.75+14.75*sin(t),DARK,1.9,'TRAVEL')
        v.rect(35.75,74,39,14,None,GOLD,1.0,'TRAVEL',True)
        v.text(55.25,81,'IRON  /  39 × 14',9,GOLD,bg=WHITE)
        v.dim(43.125,61.5,78.25,83.5,'18 3/8"',True)
        v.dim(24.5,41.125,39,42,'16 5/8"',True,pt=8.6)
        v.dim(24.5,52,27.5,31.5,'27 1/2"',True)
        v.text(15,22,'ENTRY',9,GREY)
        v.text(63,105,'H    /    MACHINE WALL',10,GREY)
        v.text(87,-5,'D    /    SORTING',9,GREY)
    elif ceiling:
        for x,d in [(18,47),(52,27),(87,27),(113.5,75),(84.5,75)]:
            v.circle(x,97-d,9,None,GOLD,.6,'LIGHTS')
            v.circle(x,97-d,1.5,WHITE,GOLD,1.2,'LIGHTS')
            v.center(x,97-d,2)
            label={(18,47):'A',(52,27):'B1',(87,27):'B2',(113.5,75):'B3',(84.5,75):'B4'}[x,d]
            v.text(x,97-d+4.5,label,10,GOLD,bg=WHITE)
        for i,(a,b,z) in enumerate([(47,100,80), (71.45,127.3,16)]):
            v.line(a,z,b,z,INK,1.5,'RAILS')
            if i==0:
                for x in [47,100]:v.circle(x,z,.58,WHITE,INK,1,'RAILS')
        v.line(33.5,95,102.5,95,GOLD,2,'LIGHTS')
        v.line(101,2,123,2,GOLD,2,'LIGHTS')
        v.path([(0,97),(0,50),(18,50)],GOLD,.55,None,'CENTRES',True)
        v.dim(0,18,97,104)
        v.dim(18,52,97,104)
        v.dim(52,87,97,104)
        v.dim(70,97,87,111,'27"',True)
        v.dim(50,97,0,-7,'47"',True)
        v.dim(0,22,127.5,134,'22"',True)
        v.dim(84.5,113.5,0,-6)
        v.dim(113.5,127.5,0,-6)
        v.text(60,44,'LOOKING DOWN',10,GREY)
    else:
        v.dim(0,103,97,106,'H   103"')
        v.dim(103,127.5,62.75,69,'F   24 1/2"')
        v.dim(62.75,97,103,110,'G   34 1/4"',True)
        v.dim(0,62.75,127.5,135,'E   62 3/4"',True)
        v.dim(71.25,127.5,-11.25,-16,'D   56 1/4"',False,HOLD)
        v.dim(0,24.5,71.25,65,'C   24 1/2"',True)
        v.dim(0,71.25,24.5,18,'B   71 1/4"')
        v.dim(60,97,0,-7,'I   37"',True,HOLD)
        v.dim(30,60,0,-7,'30"   DOOR',True)
        v.leader(0,26.75,-1,17,'A   5 1/2"','right')
        v.dim(23.75,61.5,93,86,'37 3/4"   DECK TO GLASS',True,pt=8.6)
        v.text(121,43.25,'MIRROR',8.8,DARK,True,90)
        v.text(50,44,'CLEAR FLOOR',9.5,GREY)
        v.text(16,35,'SWING',8.5,GREY)
    return v

def h_wall():
    v=View('H1','H  /  Storage, folding and machines')
    v.floor(103)
    v.ribs(33.5,102.7,60.25,82.2)
    v.rect(33.5,42.75,69.2,17.5,STONE,GRID,.45,'FINISHES')
    v.line(33.5,60.25,102.7,60.25,INK,.9,'FINISHES')
    v.rect(0,4,33.5,80.25,LIGHT,DARK)
    v.rect(.5,0,44.25,4,DARK,DARK)
    v.rect(0,83,33.5,1.25,DARK,INK)
    v.rect(0,84.25,33.5,.5,BLUE,DARK)
    v.rect(101.75,0,.75,39,BLUE,DARK)
    v.rect(102.5,0,.5,39,LIGHT,DARK)
    for f in fronts:
        if f['id'][0]=='H':v.front(f)
    for u,tag in [(H['washer'],'W'),(H['dryer'],'D')]:
        v.rect(u-13.5,0,27,38,PALE,DARK,.75,'APPLIANCES')
        v.rect(u-13.5,32.25,27,5.75,LIGHT,DARK,.5,'APPLIANCES')
        v.rect(u+3.5,33.7,8,2.8,DARK,DARK,.4,'APPLIANCES')
        for r,fill in [(11.4,WHITE),(9.2,GLASS),(7.9,OPAL)]:
            v.circle(u,17,r,fill,DARK,.6,'APPLIANCES')
        v.circle(u,35,1.9,WHITE,DARK,.8,'APPLIANCES')
        v.text(u,17,tag,14,DARK)
        v.line(u,0,u,6,GOLD,.52,'CENTRES',True)
    v.rect(33.625,39,68.875,1.25,OAK,OAK_D,.7,'OAK')
    v.rect(33.625,40.25,68.875,2.5,OAK_L,OAK_D,.6,'OAK')
    v.rect(41,40.25,20,2.5,OAK,OAK_D,.65,'OAK')
    v.rect(35.125,41.5,1.25,39,GLASS,DARK,.75,'ACCESSORIES')
    v.circle(35.75,41.5,.65,WHITE,INK)
    v.line(47,80.25,100,80.25,CHARCOAL,4,'RAILS')
    for x in [47,100]:
        v.line(x,80.25,x,84.75,CHARCOAL,2.2,'RAILS')
        v.line(x-1,84.5,x+1,84.5,CHARCOAL,1.8,'RAILS')
    for x in [87,92,97]:
        v.path([(x+.6,79.4),(x+.6,80.7),(x,81.25),(x-.55,80.66),(x,78.25),(x+2,76),(x-2,76),(x,78.25)],OAK_D,.8,None,'ACCESSORIES')
    v.dim(0,84.75,0,-7,None,True)
    v.dim(0,40.25,103,109,None,True)
    v.dim(40.25,80.25,103,109,'40" DROP',True)
    v.dim(0,103,84.75,95,'103"   FINISHED')
    for a,b in [(.5,23.5),(23.5,33.5),(33.5,44.75),(44.75,101.75)]:
        v.dim(a,b,84.75,90,'57"   CLEAR' if b==101.75 else None)
    for a,b in [(0,44.75),(44.75,59.25),(59.25,87.25),(87.25,103)]:v.dim(a,b,0,-5)
    v.dim(47,100,80.25,69,'53"   HANGING RAIL')
    v.text(71,51,'REMOVABLE COVER BELOW',8.2,GREY)
    v.line(55,50,51,42.6,GREY,.6,'NOTES')
    return v

def basket():
    v=View('H2','H1  /  Clear openings',12)
    v.floor(23.5)
    v.rect(.5,0,23,4,DARK,INK)
    v.rect(0,4,.5,79,BLUE,DARK)
    v.rect(0,83,23.5,1.25,BLUE,DARK)
    v.rect(0,84.25,23.5,.5,LIGHT,DARK)
    v.rect(.5,4,23,79,MAPLE,INK)
    for x in [.5,22.75]:v.rect(x,4,.75,79,BLUE,INK)
    for x in [1.6,22.4]:v.line(x,7,x,73,GOLD,1.3,'LIGHTS')
    for z in H['shelves']+[83]:
        v.rect(1.25,z-.75,21.5,.75,OAK_L,OAK_D,.6)
        v.leader(22.5,z,27.25,z,inch(z),pt=8.7)
    for z in [17.5,36]:
        x=H['basketAxis']
        v.rect(x-8,z,16,12,WHITE,DARK,.85,'ACCESSORIES')
        v.rect(x-7.75,z+10.9,15.5,1.1,LIGHT,DARK,.5,'ACCESSORIES')
        v.rect(x-2.5,z+8,5,1.5,MAPLE,DARK,.5,'ACCESSORIES')
        v.text(x,z+4,'16 × 12',8.5,DARK)
        v.dim(z,z+17.75,.5,-5.5,'17 3/4"',True,pt=8.5)
    for z in [8,26,48,72]:v.circle(.84,z,.38,WHITE,DARK,.65,'HINGES')
    v.text(12,60,'ADJUSTABLE',7.3,GREY)
    v.text(12,71,'LINENS',7.8,GREY)
    v.text(12,79.6,'FLAP',7.8,GREY)
    v.dim(1.25,22.75,0,-5,'21 1/2"')
    v.dim(0,84.75,0,-13,None,True)
    return v

def fold():
    v=View('H2b','H1  /  Door at 85 degrees',8)
    v.rect(.5,0,23,22.25,MAPLE,INK)
    v.rect(1.25,-.05,21.5,21.55,WHITE,DARK)
    v.rect(5.875,.75,16,19,LIGHT,DARK,.72,'ACCESSORIES')
    v.rect(5.875,-18,16,18,None,SEA,.82,'TRAVEL',True)
    v.line(13.875,20,13.875,-17,SEA,.7,'CENTRES',True)
    v.text(13.875,9.5,'16 × 19',10,DARK,bg=LIGHT)
    v.text(13.875,-9,'LIFT OUT',10,SEA,bg=WHITE)
    v.path([(1.25,-.125),(2.22,-11.21),(3.19,-.125)],BLUE,5.2,None,'FRONTS')
    v.path([(3.05,-1.87),(5.17,-1.69)],INK,4,None,'PULLS')
    v.arc(1.25,-.125,11.125,-85,0)
    v.dim(.5,23.5,22.25,26,'23"')
    v.dim(0,22.25,23.5,27.5,'22 1/4"',True)
    v.dim(0,13.875,-18,-21.5,'13 7/8" TO GUIDE',False,pt=8.2)
    return v

def rack():
    v=View('H3','H2  /  Sliding cassette',12)
    v.floor(23.625)
    v.rect(.5,4,.75,80.25,MAPLE)
    v.rect(1.25,82.75,21.5,.75,MAPLE)
    v.rect(1.25,2.625,21.5,.75,MAPLE)
    v.rect(.5,0,20.125,2.625,DARK)
    for x in [2.375,22.125]:v.rect(x,5.375,.75,75.125,OAK_L,INK)
    for z in H['rackLevels']:
        v.rect(3.125,z-.75,19,.75,MAPLE,INK)
        v.rect(3.125,z,19,1.25,OAK_L,OAK_D)
        v.line(3.125,z+2,22.125,z+2,INK,1.2,'RAILS')
        v.leader(11,z,-2.75,z,inch(z),'right',pt=8.7)
    for z0,hi in [(5.375,82.75),(3.375,5.375)]:
        if z0==5.375:z0=80.5
        v.rect(2.375,z0,20.5,hi-z0,GLASS,DARK,.55,'GUIDES')
    for f in fronts:
        if f['id'][:2]=='H2':
            v.rect(22.875,f['lo']+.0625,.75,f['height'],BLUE,INK,.85,'FRONTS')
    v.rect(23.625,38,1.375,.5,INK,INK,.7,'PULLS')
    v.rect(42.875,4,.75,79,None,SEA,.8,'TRAVEL',True)
    for z in H['rackLevels']:
        v.line(23.625,z,42.875,z,SEA,.65,'TRAVEL',True)
    v.dim(23.625,43.625,83,88.25,'20"   TRAVEL')
    v.dim(0,23.625,0,-5)
    v.text(33.625,43,'OPEN',8.8,SEA)
    return v

def drawer():
    v=View('H3b','H3  /  Drawer section',10)
    v.floor(33.5,40.25)
    v.rect(6.25,4,.5,35,MAPLE,INK)
    v.rect(6.75,4,24.875,.75,MAPLE,INK)
    for d in [6.75,28.625]:v.rect(d,38.25,3,.75,MAPLE)
    v.rect(.125,39,33.375,1.25,OAK,OAK_D,.8,'OAK')
    v.rect(6.25,0,23.25,4,DARK,INK)
    for b in boxes[:3]:
        z,h=b['bottom'],b['height']
        f=next(p for p in fronts if p['id']==b['id'])
        v.rect(9.75,z,22,h,MAPLE,INK)
        v.rect(31.75,f['lo']+.0625,.75,f['height'],BLUE,DARK,.75,'FRONTS')
        v.rect(32.5,f['v']-.25,1.375,.5,INK,INK,.6,'PULLS')
        v.rect(9.75,b['runner']-.895,22,1.79,GLASS,DARK,.45,'GUIDES')
        v.text(20.75,z+h*.68,b['id'],8.6,DARK)
        v.leader(10,b['runner'],-1,b['runner'],inch(b['runner']),'right')
    v.text(3.1,21.5,'CHASE',8.5,GREY,True,90)
    v.dim(0,33.5,40.25,45)
    v.dim(9.75,31.75,0,-4,'22"   BOX')
    v.dim(0,40.25,33.5,38,None,True)
    return v

def ironing():
    v=View('H4','H  /  Ironing and drying',9)
    v.rect(23.5,39,10,45.25,BLUE,DARK)
    v.rect(33.5,39,69,1.25,OAK,OAK_D)
    v.rect(33.5,40.25,69,2.5,OAK_L,OAK_D)
    v.line(23,84.75,103,84.75,INK,1.6,'WALLS')
    for x in [47,100]:
        v.line(x,80.25,x,84.75,CHARCOAL,2.6,'RAILS')
        v.line(x-1,84.5,x+1,84.5,CHARCOAL,1.8,'RAILS')
    v.line(47,80.25,100,80.25,CHARCOAL,5,'RAILS')
    v.rect(35.125,41.5,1.25,39,LIGHT,DARK,.8,'ACCESSORIES')
    v.rect(35.75,40.875,39,1.25,MINT,SEA,.82,'TRAVEL')
    v.rect(33.5,40.75,.25,5,CHARCOAL,INK)
    v.line(33.75,42,35.75,41.5,INK,2)
    v.circle(35.75,41.5,.65,WHITE,INK,.9,'HINGES')
    v.arc(35.75,41.5,39,0,90)
    v.dim(35.75,74.75,39,34,'39"   THROW')
    v.dim(47,100,84.75,90,'53"   RAIL')
    v.dim(40.25,80.25,102.5,107.5,'40"   DROP',True)
    v.dim(80,98,39,34,'18"   PARK')
    v.text(52,51,'CLEAR THE SWEEP',10,GOLD)
    v.text(28.5,61,'FIXED GABLE',10,WHITE,True,90)
    for i,x in enumerate([83,88.5,94]):
        v.path([(x+.5,79.1),(x+.5,80.75),(x,81.1),(x-.65,80.4),(x,77.5),(x-2.2,75.5),(x-2,44.25),(x+2,44.25),(x+2.2,75.5),(x,77.5)],DARK,.7,LIGHT if i!=1 else GLASS,'ACCESSORIES')
    v.text(88.5,60,'36"   SHIRT',8.6,DARK,True,90)
    return v

def d_wall():
    v=View('D1','D  /  Apron sink and sorting')
    v.floor(56.25)
    v.rect(0,36,56.25,21,STONE,GRID,.5,'FINISHES')
    v.ribs(0,56.25,57,84.75)
    v.line(0,57,56.25,57,CHARCOAL,.9,'FINISHES')
    v.rect(2.875,39,25.25,44,WHITE,DARK,.8,'FINISHES')
    v.ribs(4,27,40,82,BLUE,c='#7698A9')
    v.rect(4,40,23,.625,OAK,OAK_D,.7,'OAK')
    for y in [57,70]:
        v.rect(4,y,23,.875,OAK,OAK_D,.6,'OAK')
        v.line(4.4,y-.25,26.6,y-.25,'#ECB167',1.6,'LIGHTS')
    v.rect(0,0,56.25,4,DARK,INK)
    v.rect(0,4,56.25,30.75,BLUE,DARK)
    for f in fronts:
        if f['id'][0]=='D':v.front(f)
    v.rect(.125,34.75,56,1.25,OAK,OAK_D,.6,'OAK')
    v.rect(B['left'],B['bottom'],B['width'],B['height'],WHITE,INK,.9,'FIXTURES')
    for i in range(11):
        v.rect(5.6+1.85*i,24.8,.8,8.9,OPAL,GRID,.55,'FIXTURES')
    hot,axis,cold,spray=T['holes']
    for x in (hot,cold):
        v.line(x,36,x,41.4375,INK,2.45,'FIXTURES')
        v.line(x-T['handle']/2,41.4375,x+T['handle']/2,41.4375,INK,1.95,'FIXTURES')
    v.line(hot,38.7,cold,38.7,INK,2.2,'FIXTURES')
    v.line(axis,36,axis,36+T['height'],INK,3.8,'FIXTURES')
    v.line(spray,36,spray,36+T['sprayHeight'],INK,4,'FIXTURES')
    v.line(.2,78.5,56.05,78.5,INK,4.6,'RAILS')
    for x in [.3,55.95]:v.line(x,77.34,x,79.66,INK,3,'RAILS')
    v.dim(0,56.25,84.75,95,'56 1/4"   VERIFY',False,HOLD)
    v.dim(.5,30,84.75,90)
    v.dim(30,55.75,84.75,90)
    for a,b in [(0,15.25),(15.25,30),(30,42.875),(42.875,55.75)]:v.dim(a,b,0,-5)
    v.dim(0,36,56.25,62,None,True)
    v.dim(36,78.5,56.25,62,None,True)
    v.dim(0,84.75,0,-7,None,True)
    v.dim(4,27,70,65,'23"   NICHE')
    v.dim(40,82,28.125,34,'42"   OPENING',True)
    v.dim(B['left'],B['right'],34.75,29.7,'23.82"   APRON',False,pt=8.7)
    return v

def sink_section():
    v=View('D2','D1  /  Wet section',7)
    v.rect(.5,0,19.25,4,DARK,INK)
    v.rect(1.25,4,20.625,.75,MAPLE,INK)
    v.rect(22,4.0625,.75,18.625,BLUE,INK,.8,'FRONTS')
    v.rect(22,22.75,.75,1.795,BLUE,INK)
    for z in [4.75,25]:v.rect(.5,z,.75,2.5,MAPLE,INK)
    v.rect(-.5,0,.5,40,STONE,DARK,.7,'WALLS')
    v.line(-11.25,40,0,40,INK,1.3,'WALLS')
    v.rect(.125,34.75,6.795,1.25,OAK,OAK_D,.8,'OAK')
    v.rect(-10.75,40,11.25,.625,OAK,OAK_D,.7,'OAK')
    v.path([(6.34,34.75),(6.34,24.67),(24.25,24.67),(24.25,34.75),(23.545,34.75),(23.545,25.69),(7.045,25.69),(7.045,34.75),(6.34,34.75)],INK,.9,PALE,'FIXTURES')
    v.path([(15.295,24.67),(15.295,12),(14.8,11),(12.3,11),(11.3,14),(0,14)],GREY,5,None,'SERVICES')
    d=T['depth']
    tip=d+T['reach']
    v.path([(d,36),(d,45.5),(d+3,45.5),(9.5,48.6),(10.65,48.75),(11.5,48.4),(tip,47.4),(tip,36+T['clearance'])],CHARCOAL,4,None,'FIXTURES')
    v.rect(d-1.0625,36,2.125,.65,INK,INK,.5,'FIXTURES')
    v.line(15.295,25.69,15.295,11.75,GREY,4,'SERVICES')
    v.rect(6.6,23.17,15.05,1.5,LIGHT,DARK,.6,'SUPPORT',True)
    v.line(0,0,26,0,INK,1.6,'WALLS')
    v.dim(0,23.75,0,-3.5)
    v.dim(0,36,23.75,28,None,True)
    v.dim(0,14,0,-6.5,'14"   WASTE',True)
    v.dim(14,40,0,-6.5,'26"',True)
    v.text(15.295,30.2,'DV-1K022',9.8,DARK)
    v.leader(8,23.75,3,19,'CRADLE','left',pt=8.4)
    v.dim(6.34,24.25,34.75,40,'17.91"')
    v.dim(0,6.34,36,44,'6.34"',pt=8.5)
    v.leader(10.65,48.75,17,50.25,'49" TOP',pt=8.4)
    return v

def sorter():
    v=View('D3','D2  /  Face removed',5)
    v.floor(25.75,36)
    v.rect(0,0,25.75,4,DARK,INK)
    for x in [0,25]:v.rect(x,4,.75,30.75,MAPLE,INK)
    for z in [4,27.875,34]:v.rect(.75,z,24.25,.75,MAPLE,INK)
    v.rect(12.5,4.75,.75,23.125,MAPLE,INK)
    v.rect(0,34.75,25.75,1.25,OAK,OAK_D,.9,'OAK')
    for b in boxes[3:]:
        x,w,z=b['x']-30,b['width'],b['bottom']
        v.rect(x-w/2,z,w,b['height'],OAK_L,OAK_D,.75,'BOXES')
        if b['id']!='D2c':
            v.rect(x-4.5,5.75,9,17.5,MINT,SEA,.85,'ACCESSORIES',True)
            v.text(x,14,b['id'],11.8,DARK)
        else:v.text(x,31.5,'D2c   /   UTILITY',10,DARK)
        for xx in [x-w/2-.5,x+w/2]:
            v.rect(xx,b['runner']-.895,.5,1.79,INK,INK,.45,'GUIDES')
        v.dim(x-w/2,x+w/2,z,z+(3.6 if z<20 else -1.1),pt=8.8)
    v.dim(.75,12.5,0,-2.25)
    v.dim(13.25,25,0,-2.25)
    v.dim(0,25.75,36,38.5)
    v.dim(4.75,27.875,25.75,28.2,None,True)
    v.dim(28.625,34,25.75,28.2,None,True,pt=8.6)
    return v

def niche():
    v=View('D4','D  /  Recess and trim',7)
    v.rect(0,36,31,21,STONE,GRID,.5,'FINISHES')
    v.ribs(0,31,57,84.75)
    v.rect(2.875,39,25.25,44,WHITE,DARK,.65,'FINISHES')
    v.ribs(4,27,40,82,BLUE,c='#6A8D9E')
    for x in [2.8,28.2]:v.line(x,39.5,x,83,CHARCOAL,1.1,'FINISHES')
    for z in [57,70,82]:
        if z!=82:v.rect(4.125,z,22.75,.875,OAK,OAK_D,.8,'OAK')
        v.line(4.4,z-.18,26.6,z-.18,'#FFD796',2.2,'LIGHTS')
    v.rect(4.125,40,22.75,.625,OAK,OAK_D,.68,'OAK')
    v.dim(4,27,84.75,87.75,'23"')
    v.dim(36,40,31,34,'4"',True)
    v.dim(40,57,31,34,None,True)
    v.dim(57,70,31,34,None,True)
    v.dim(70,82,31,34,None,True)
    v.dim(40,82,0,-2.75,'42"   BEFORE FIT-OUT',True)
    v.line(15.25,36,15.25,54.8,WHITE,.7,'CENTRES',True)
    v.line(0,36,31,36,INK,1.25,'OAK')
    v.dim(0,15.25,36,33,'15 1/4"   TO DRAIN',pt=8.9)
    for z,txt in [(48,'16 3/8"'),(63.75,'12 1/8"'),(76,'11 1/8"')]:v.text(15.5,z,txt,11,WHITE,bg=DARK)
    return v

def h_top():
    v=View('C1','H  /  Oak and services in plan',9)
    v.path([(33.5,0),(103,0),(103,-33.5)],INK,1.8,None,'WALLS')
    v.path([(33.625,-.125),(41,-.125),(41,-5.5),(61,-5.5),(61,-.125),(102.5,-.125),(102.5,-33.5),(33.625,-33.5),(33.625,-.125)],OAK_D,1.1,OAK_L,'OAK')
    for j in range(1,16):
        d=-j*2.07
        if d>-5.5:
            for a,b in [(33.625,41),(61,102.5)]:v.line(a,d,b,d,'#D5BC9D',.42,'GRAIN')
        else:v.line(33.625,d,102.5,d,'#D5BC9D',.42,'GRAIN')
    v.rect(41.0625,-5.5,19.875,4.875,WHITE,GOLD,.8,'OAK',True)
    v.rect(43,-1.4,12,1.4,GLASS,DARK,.6,'SERVICES')
    v.text(51,-3.6,'LIFT OUT',8.2,GOLD)
    for a in [44,101.75]:v.rect(a,-32,.75,25.5,None,DARK,.7,'SUPPORT',True)
    for a in [46,69]:v.line(a,-30,a+30,-30,DARK,.74,'SUPPORT',True)
    for x in [59.25,87.25]:
        v.line(x,-6,x,-36,GREY,.5,'CENTRES',True)
        v.text(x,-20,'CL  '+inch(x),9,DARK,bg=OAK_L)
    v.dim(33.625,41,0,4.5)
    v.dim(41,61,0,4.5,'20"   ACCESS')
    v.dim(61,102.5,0,4.5)
    v.dim(33.625,102.5,0,9,'68 7/8"   NET')
    v.dim(-33.5,-.125,103,107,None,True)
    v.dim(-5.5,0,61,65,'5 1/2"',True,pt=8.4)
    v.dim(44.75,101.75,-33.5,-38,'57"   BETWEEN SUPPORTS')
    v.text(73,-26,'GRAIN  >',9,GOLD,bg=OAK_L)
    return v

def d_top():
    v=View('C2','D  /  Oak, sink and deck drilling zones',6)
    v.path([(0,-24.5),(0,0),(56.25,0),(56.25,-24.5)],INK,1.6,None,'WALLS')
    v.rect(B['left'],-B['front'],B['width'],B['depth'],PALE,INK,.9,'FIXTURES')
    v.rect(B['centre']-B['bowlW']/2,-B['axisD']-B['bowlD']/2,B['bowlW'],B['bowlD'],WHITE,GRID,.7,'FIXTURES')
    v.circle(15.25,-B['axisD'],1.765,OPAL,GREY,.65,'FIXTURES')
    l,r,b=B['openingLeft'],B['openingRight'],B['openingBack']
    v.path([(.125,-.125),(56.125,-.125),(56.125,-23.75),(r,-23.75),(r,-b),(l,-b),(l,-23.75),(.125,-23.75),(.125,-.125)],OAK_D,.86,OAK_L,'OAK')
    v.line(15.25,-24.25,15.25,0,GOLD,.56,'CENTRES',True)
    hot,axis,cold,spray=T['holes']
    d=-T['depth']
    for a in T['holes']:
        v.circle(a,d,1 if a==spray else 1.0625,None,DARK,.65,'CENTRES')
        v.center(a,d,.91)
    v.line(hot,d,cold,d,CHARCOAL,1.4,'FIXTURES')
    v.line(axis,d,axis,d-T['reach'],CHARCOAL,2,'FIXTURES')
    v.circle(axis,d-T['reach'],.42,WHITE,INK,.65,'FIXTURES')
    v.dim(.125,56.125,0,7,'56"   NET')
    v.dim(0,15.25,0,3,'15 1/4"   TO DRAIN')
    v.dim(axis,spray,0,3)
    v.dim(-23.75,-.125,56.25,59.5,None,True)
    v.dim(-b,0,0,-3.2,'6.92"',True)
    v.dim(l,r,-23.75,-26.75,'22.65"   VERIFY')
    v.dim(r,56.125,-23.75,-26.75)
    v.dim(.125,l,-23.75,-26.75,'3.8"',False,pt=8.15)
    v.text(15.25,-19.5,'DV-1K022',10,DARK,bg=WHITE)
    v.text(41.75,-10,'CLEAR LANDING',10,OAK_D)
    v.text(41.75,-13.5,'GRAIN   >',8.6,OAK_D)
    v.line(30,-5.25,30,-23.75,GREY,.6,'HIDDEN',True)
    return v

def face():
    v=View('F1b','D2a  /  Typical horizontal pull',4)
    f=next(p for p in fronts if p['id']=='D2a')
    w,h=f['width'],f['height']
    v.rect(0,0,w,h,LIGHT,DARK,.75,'FRONTS')
    v.rect(2.125,2.125,w-4.25,h-4.25,WHITE,DARK,.65,'FRONTS')
    v.bar(f['dx'],f['dy'],f['cc'],holes=True)
    v.line(0,f['dy'],w,f['dy'],GOLD,.55,'CENTRES',True)
    v.dim(0,f['dx'],0,-1.7,'6 3/8"')
    v.dim(0,f['dy'],w,w+2,'22 13/16"',True)
    v.dim(f['dx']-f['cc']/2,f['dx']+f['cc']/2,h,h+1.6,'6 5/16"*')
    v.dim(0,w,h,h+3.2)
    v.line(f['dx'],0,f['dx'],h,GOLD,.55,'CENTRES',True)
    v.text(w/2,12,'D2a',12,DARK,bg=WHITE)
    return v

def return_e():
    v=View('X2','E  /  Backlit arch',12)
    v.floor(62.75)
    v.rect(39,0,23.75,36,LIGHT,DARK)
    v.rect(39,34.75,23.75,1.25,OAK,OAK_D)
    v.rect(39,36,23.75,21,STONE,GRID,.6,'FINISHES')
    x=19.5
    for a,f,t in [(1,CLAY,GOLD),(0,GLASS,DARK)]:
        r=15+a
        v.path([(x-r,10-a)]+[(x+r*cos(radians(i)),61+r*sin(radians(i))) for i in range(180,-1,-3)]+[(x+r,10-a),(x-r,10-a)],t,.7,f,'ACCESSORIES')
    v.line(46.45,58.6,55.05,58.6,INK,2.85,'RAILS')
    for a in [46.45,55.05]:v.circle(a,58.6,.8,CHARCOAL,INK)
    v.circle(46.75,78.5,1.16,WHITE,INK,.65,'RAILS')
    v.circle(46.75,78.5,.56,INK,INK)
    v.text(19.5,42,'30 × 66',12,DARK)
    v.dim(10,76,62.75,69,'66"',True)
    v.dim(0,10,62.75,69,'10"',True)
    v.dim(39,62.75,0,-5)
    v.dim(0,39,0,-5,'39"   FREE')
    v.dim(4.5,34.5,84.75,90,'30"')
    v.dim(46.75,62.75,84.75,90,'16"')
    v.dim(0,58.6,0,-6,'58.6"',True)
    return v
def views():
    items=[plan(),plan(True),h_wall(),basket(),fold(),rack(),drawer(),ironing(),d_wall(),sink_section(),sorter(),niche(),h_top(),d_top(),face(),plan(ceiling=True),return_e()]
    return {v.id:v for v in items}

def dxf(file=None):
    import ezdxf
    from ezdxf import units as u
    from ezdxf.enums import TextEntityAlignment as TA
    book=ezdxf.new('R2010',units=u.IN,setup=True)
    space=book.modelspace()
    book.header['$MEASUREMENT']=0
    book.header['$LUNITS']=5
    book.header['$LUPREC']=6
    book.linetypes.add('HB-Short',pattern=[1.25,.8,-.45])
    colours=dict(DIMENSIONS=5,OAK=32,CENTRES=30,FRONTS=4,GUIDES=154,PULLS=7,TRAVEL=3,NOTES=7,
                 SERVICES=1,LIGHTS=2,WALLS=7,FINISHES=8,GRAIN=44,ACCESSORIES=6,RAILS=160,SUPPORT=6,TITLE=5)
    def attrs(layer,dashed=False,t=.5):
        if layer not in book.layers:
            book.layers.add(layer,color=colours.get(layer,7))
        return {'layer':layer,'linetype':'HB-Short' if dashed else 'BYLAYER','lineweight':min([13,18,25,35,50,70],key=lambda x:abs(x-28*t))}
    def label(x,y,s,h,deg=0,align='mid',layer='TITLE',bg=None):
        rm=str.maketrans({'•':'/','×':'x','·':'/'})
        if bg:
            note=space.add_mtext(s.translate(rm),dxfattribs={**attrs(layer),'char_height':h})
            note.set_location((x,y),rotation=deg,attachment_point={'left':4,'mid':5,'right':6}[align])
            note.set_bg_color('canvas',scale=1.15)
            return
        space.add_text(s.translate(rm),height=h,rotation=deg,dxfattribs=attrs(layer)).set_placement((x,y),
            align={'left':TA.MIDDLE_LEFT,'right':TA.MIDDLE_RIGHT,'mid':TA.MIDDLE_CENTER}[align])
    label(0,150,'FLEUR   /   HARBOUR BLUE     |     HB-01     |     MILLWORK    28 DEC 2026',4,align='left')
    label(0,140,'REAL INCHES   /   MODEL SPACE 1:1   /   QUOTATION ONLY   /   FIELD VERIFY   /   NO CNC',2.3,align='left')
    label(0,133,'Use with HB-01 PDF. Wall H from I. Wall D from E. Levels from finished floor. * Match pull template.',1.7,align='left')
    for i,v in enumerate(views().values()):
        # Independent typical details. Each figure remains drawn at actual size.
        ox=i%3*178
        oy=-190*(i//3)
        label(ox-12,oy+117,v.id+'    /    '+v.title,2.4,align='left')
        space.add_line((ox-12,oy+112),(ox+142,oy+112),dxfattribs=attrs('TITLE'))
        for op in sorted(v.ops,key=lambda op:op[0]=='text'):
            if op[0]=='text':
                _,(x,y),s,h,_,_,deg,align,bg,layer=op
                label(x+ox,y+oy,s,h*.73,deg,align,layer,bg)
            else:
                k,p,c,t,fill,layer,dashed=op
                if not c:continue
                kw=attrs(layer,dashed,t)
                if k=='path':
                    pts=[(ox+x,oy+y) for x,y in p]
                    if len(pts)==2:space.add_line(*pts,dxfattribs=kw)
                    else:space.add_lwpolyline(pts[:-1] if pts[0]==pts[-1] else pts,close=pts[0]==pts[-1],dxfattribs=kw)
                elif k=='circle':space.add_circle((ox+p[0],oy+p[1]),p[2],dxfattribs=kw)
    from ezdxf import zoom
    zoom.extents(space,factor=1.06)
    f=file or OUT/'Fleur-Joinery.dxf'
    book.saveas(f)
    chk=ezdxf.readfile(f)
    assert chk.units==u.IN and len(chk.modelspace())==len(space) and not chk.audit().has_errors
    print('DXF audit passed.',len(views()),'views,',len(space),'entities with',len(book.layers),'layers.')
if __name__=='__main__':dxf()
