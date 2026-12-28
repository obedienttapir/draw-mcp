"""Tabloid print set. Static vector drawings plus archived planner views.
Regenerate with python publication.py. Run verify.py first.
"""
from drawings import *
from schedule import materials as mats, hardware as fittings, sources, stocks
import sys,io,os
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor as color
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.units import inch as unit
from functools import lru_cache

W,Y=1224,792
L,RX=42,1182
CW=RX-L
FONT=Path(os.getenv('NOTO_DIR','/usr/share/fonts/truetype/noto'))
for f,filename in [('text','NotoSans-Regular'),('bold','NotoSans-Bold'),('roman','NotoSerif-Regular'),('italic','NotoSerif-Italic')]:
    fm.registerFont(TTFont(f,str(FONT/(filename+'.ttf'))))
draws=views()
OUT_PATH=OUT
name='Fleur-Harbour-Blue-Millwork.pdf'
tableOfContents=[]
warnings=[]
n=0
links=[]
@lru_cache
def photo(j):
    art=OUT_PATH/'views'/f'{j:02d}.jpg'
    return ImageReader(str(art))
def width(s,f='text',p=11):
    return fm.stringWidth(str(s),f,p)
def rule(x,y,u,v,c=GRID,t=.65,dash=False):
    pdf.setLineWidth(t);pdf.setStrokeColor(color(c))
    if dash:pdf.setDash([3.3,2.65])
    pdf.line(x,y,u,v)
    if dash:pdf.setDash()
def box(x,y,w,h,fill=WHITE,c=None,t=.6):
    if fill:pdf.setFillColor(color(fill))
    if c:pdf.setLineWidth(t);pdf.setStrokeColor(color(c))
    pdf.rect(x,y,w,h,stroke=int(bool(c)),fill=int(bool(fill)))
def txt(x,y,s,p=11,f='text',c=INK,a='left',maxw=None):
    s=str(s)
    if maxw and width(s,f,p)>maxw+.4:warnings.append((n,'long text',round(width(s,f,p)-maxw),s[:44]))
    pdf.setFont(f,p)
    pdf.setFillColor(color(c))
    if a=='mid':pdf.drawCentredString(x,y,s)
    elif a=='right':pdf.drawRightString(x,y,s)
    else:pdf.drawString(x,y,s)
def wrap(s,w,p=11,f='text'):
    lines=[]
    for para in str(s).split('\n'):
        cur=''
        for word in para.split():
            cand=cur+' '+word if cur else word
            if width(cand,f,p)>w and cur:
                lines.append(cur)
                cur=word
            else:cur=cand
        lines.append(cur)
    return lines
def para(x,y,w,s,p=11,lead=15.8,c=INK,f='text'):
    for line in wrap(s,w,p,f):
        txt(x,y,line,p,f,c,maxw=w)
        y-=lead
    return y
def caption(x,y,w,s):
    return para(x,y,w,s,9,12.6,GREY)
def title(x,y,w,s):
    txt(x,y,s,15,'roman',DARK,maxw=w)
    return y-20
def label(x,y,w,s,c=GOLD):
    txt(x,y,s.upper(),9.6,'bold',c,maxw=w)
    return y-18
def block(x,y,w,head,copy,p=11,lead=15.8):
    return para(x,title(x,y,w,head),w,copy,p,lead)-14
def notice(x,y,w,head,copy,warm=True,p=10.4,lead=14.6):
    lines=wrap(copy,w-29,p)
    height=36+len(lines)*lead
    box(x,y-height,w,height,CLAY if warm else OPAL)
    box(x,y-height,2.4,height,GOLD if warm else SEA)
    txt(x+14,y-17,head.upper(),9.25,'bold',HOLD if warm else DARK,maxw=w-23)
    para(x+14,y-34,w-29,copy,p,lead,INK)
    return y-height-12
def image(j,x,y,w,h,ax=.5,ay=.5):
    im=photo(j)
    a,b=im.getSize()
    k=max(w/a,h/b)
    pdf.saveState()
    path=pdf.beginPath();path.rect(x,y,w,h)
    pdf.clipPath(path,stroke=0)
    pdf.drawImage(im,x-ax*(a*k-w),y-ay*(b*k-h),a*k,b*k)
    pdf.restoreState()
def rend(j,x,top,w,h,s='',ax=.5,ay=.5):
    image(j,x,top-h,w,h,ax,ay)
    if s:return caption(x,top-h-13,w,s)-14
    return top-h-18
def table(x,top,col,head,rows,rh=23,p=10.5,align='',header=23,cond=None,background=True):
    total=sum(col);top=float(top)
    assert len(head)==len(col)
    box(x,top-header,total,header,DARK)
    def row(vals,t,h,fontSize,headerRow=False):
        assert len(vals)==len(col),vals
        a=x
        for i,(s,b) in enumerate(zip(vals,col)):
            pos=align[i] if i<len(align) else 'l'
            xx=a+7.5 if pos=='l' else (a+b/2 if pos=='c' else a+b-7.5)
            c,f=(WHITE,'bold') if headerRow else ((DARK,'bold') if i==0 else (INK,'text'))
            if isinstance(s,tuple):s,c=s
            txt(xx,t-h/2-fontSize*.338,s,fontSize,f,c,{'r':'right','c':'mid','l':'left'}[pos],b-14 if pos!='c' else b-6)
            a+=b
    row(head,top,header,min(p,9.4),True)
    top-=header
    for j,vals in enumerate(rows):
        if cond and cond(j,vals):box(x,top-rh,total,rh,CLAY)
        elif j%2==0 and background:box(x,top-rh,total,rh,PALE)
        row(vals,top,rh,p)
        top-=rh
    rule(x,top,x+total,top,DARK,.56)
    return top-22
def check(y,lo=51,label='bottom'):
    if y<lo:warnings.append((n,label,round(y,2),'limit '+str(lo)))
def link(url,x,y,label,p=10.5,c=DARK):
    txt(x,y,label,p,'bold',c)
    right=x+width(label,'bold',p)
    rule(x,y-2,right,y-2,c,.42)
    if url.startswith('https://'):pdf.linkURL(url,(x,y-4,right,y+p))
    else:pdf.linkRect(label,url,(x,y-4,right,y+p),relative=0,thickness=0)
    links.append(url)
def drawing(id,x,y):
    v=draws[id]
    k=v.s
    pdf.saveState();pdf.translate(x,y)
    for op in v.ops:
        if op[0]=='text':
            _,(a,b),s,sz,c,bd,deg,align,bg,layer=op
            pdf.saveState();pdf.translate(a*k,b*k);pdf.rotate(deg)
            p=sz*k;f='bold' if bd else 'text'
            if bg:
                w=width(s,f,p)
                box((-w/2 if align=='mid' else (-w if align=='right' else 0))-2,-p*.65,w+4,p*1.36,bg)
            txt(0,-p*.349,s,p,f,c,align)
            pdf.restoreState()
        else:
            kind,path,c,t,fill,layer,dash=op
            if c:pdf.setStrokeColor(color(c));pdf.setLineWidth(t)
            if fill:pdf.setFillColor(color(fill))
            if dash:pdf.setDash([3.1,2.6])
            if kind=='circle':
                a,b,r=path
                pdf.circle(a*k,b*k,r*k,fill=int(bool(fill)),stroke=int(bool(c)))
            else:
                pts=pdf.beginPath()
                pts.moveTo(path[0][0]*k,path[0][1]*k)
                for a,b in path[1:]:pts.lineTo(a*k,b*k)
                if path[-1]==path[0]:pts.close()
                pdf.drawPath(pts,fill=int(bool(fill)),stroke=int(bool(c)))
            if dash:pdf.setDash()
    pdf.restoreState()
def page(code,section,head,subtitle='',scale='',cover=False):
    global n
    if n:pdf.showPage()
    n+=1
    pdf.bookmarkPage(code)
    pdf.addOutlineEntry(code+'    '+head,code,level=0)
    tableOfContents.append((code,head))
    if cover:return
    rule(42,749,1182,749,GRID,.8)
    box(42,749,48,3,BLUE)
    txt(42,759,'FLEUR    /    HARBOUR BLUE',9.5,'bold',DARK)
    txt(291,759,section.upper(),9.5,'bold',GOLD)
    txt(1182,758,code,14,'bold',DARK,'right')
    txt(42,707,head,30,'roman',INK,maxw=997)
    if subtitle:txt(43,682,subtitle,11,'text',GREY,maxw=1125)
    if scale:txt(1182,708,scale,10.3,'bold',DARK,'right')
    rule(42,49,1182,49,GRID,.8)
    txt(42,27,'HB-01     /     28 DEC 2026',9.1,'bold',DARK)
    txt(258,27,'PRICING + COORDINATION     /     CHECK ON SITE BEFORE FABRICATION',8.9,'bold',HOLD)
    txt(898,27,'INCHES     /     17 × 11',9.1,'bold',GREY)
    link('G01',1045,27,'INDEX',9.1)
    txt(1182,25,f'{n:02d}',13,'bold',DARK,'right')
def start():
    global pdf
    pdf=canvas.Canvas(str(OUT/name),pagesize=(W,Y),pageCompression=1,invariant=1)
    pdf.setAuthor('Fleur  /  Basement Planner')
    pdf.setTitle('Fleur   /   Harbour Blue  -  Cabinetry and oak worktops  -  HB-01')
    pdf.setSubject('Custom laundry millwork. Dimensioned price set with site verification register.')
    pdf.setCreator('Basement Planner | home-cinema')
    pdf.showOutline()
    pdf.setViewerPreference('PrintScaling','None')
def finish():
    pdf.save()
    print(str(n)+' sheets, '+str(len(links))+' links. Layout advisory items',len(warnings))
    for item in warnings:print(*item)

def opening():
    page('G00','Cabinetry','Fleur | Harbour Blue',cover=True)
    box(0,0,W,Y,INK)
    image(48,0,277,W,515,ay=.66)
    box(0,274,W,3,OAK)
    txt(49,232,'ROOM 05    /    CUSTOM LAUNDRY CABINETRY',11,'bold',OAK_L)
    txt(45,155,'Fleur',63,'roman',WHITE)
    txt(48,98,'Harbour Blue',35,'italic',OAK_L)
    txt(49,43,'HB-01     /     PRICING SET     /     28 DEC 2026',10,'bold',WHITE)
    rule(531,48,531,233,BLUE,.85)
    txt(573,215,'The cabinetmaker’s set',23,'roman',WHITE)
    para(574,180,540,'Two carry baskets behind folding doors, a six-level supply rack and a white oak worktop. Across the aisle, a fluted apron sink sits beside two independent laundry drawers.',13,20,WHITE)
    link('G01',574,61,'OPEN THE DRAWING INDEX',10.5,OAK_L)
    txt(1175,61,'SITE CHECK REQUIRED',10,'bold',OAK_L,'right')
    page('G01','Issue guide','How to use this set','Follow the sheet codes in the left column. The CAD, workbook and drawings share revision HB-01.','INDEX')
    groups=[
      ('A01','Room survey','Wall letters, survey differences and setting-out points'),
      ('A02','Clearances','Door swings, drawers, baskets and operating space'),
      ('H01','Machine wall','Closed fronts and the 57" clear opening'),
      ('H02','Basket cupboard','Shelf heights, fold, lift and guide marks'),
      ('H03','Rack and drawers','Cassette, boxes and slide positions'),
      ('H04','Ironing and hanging','Board, rail, mounting points and garment lengths'),
      ('D01','Sink wall','Elevation and the narrower site option'),
      ('D02','Wet cabinet','Apron support, plumbing and the selected sink'),
      ('D03','Sorter','Hamper interiors, divider and travel stops'),
      ('D04','Recess','Shelves, lights, trim and shower boundary'),
      ('C01','Folding top','Oak layout, service cover, support and fixings'),
      ('C02','Sink top','Drilling zones and oak construction'),
      ('F01','Door schedule','All 13 faces and 11 pull locations'),
      ('F02','Hardware','Fittings, quantities, fixing positions and checks'),
      ('F03','Box schedule','Runner lengths, loads and fixing details'),
      ('M01','Finishes','Substrates, coating system and samples'),
      ('M02','Surfaces','Backsplashes, ivory fluting and floor tile'),
      ('X01','Coordination','Lighting plan, electrical and plumbing datums'),
      ('X02','Mirror wall','Mirror, towel rail and concealed wiring'),
      ('S01','Stock schedules','164 components and 97 stock lines'),
      ('Q01','Tolerances','Proposed acceptance targets and installation sequence'),
      ('Q02','Site record','Field worksheet and release checks'),
      ('Q03','Tender return','Scope, product links, tests and handover')]
    y=650
    for i,(code,title_,note) in enumerate(groups):
        link(code,43,y,code,10.6,GOLD)
        txt(104,y,title_,11,'bold',DARK)
        txt(254,y,note,10.5,'text',INK,maxw=385)
        for j,k in enumerate({'D02':['W01'],'C02':['C03'],'S01':['S02','S03','S04']}.get(code,[])):
            link(k,527+42*j,y,k,10.4,GOLD)
        rule(42,y-8.5,646,y-8.5,GRID,.45)
        y-=25.55
    x=690;w=492
    y=rend(5,x,662,w,239,'From the entry. The arched mirror sits on wall E, between the two working areas.')
    y=block(x,y,w,'What is fixed','Keep the stepped room, 30" door, existing recess, drain and paired front-loaders. Use the two carry baskets in place of the former hanging cupboard. Keep the service cover removable.')
    y=block(x,y,w,'What this issue selects','Finished sizes, stock thicknesses, the black pull family and placement, sizing rules for the moving boxes, oak details and target tolerances. Planner views illustrate the design. The dimension tables govern the quote.')
    y=notice(x,y,w,'Before fabrication','Resolve D and I. Obtain the appliance manuals, actual sink, faucet and hardware samples. Confirm backing, utilities and finish build-ups. Require the shop’s coordinated drawings and a signed field check.')
    check(y)
    txt(692,78,'1" PRINT CHECK',8.5,'bold',GREY)
    rule(785,81,857,81,INK,1)
    for xx in [785,857]:rule(xx,76,xx,86,INK,1)
    txt(872,78,'Print at 100%. Use written figures.',9,'text',GREY)
def room():
    page('A01','Existing room','Existing room and setting-out points','Follow the wall letters from the hinge return. The two amber dimensions close the model and require a new tape reading.','PLAN   1:15')
    drawing('A1',133,142)
    x,w=858,324
    y=table(x,661,[123,96,105],['Run','Model','Sketch'],[(k+'   '+s,inch(R['edges'][k]),inch(model['tape'][k])) for k,s in zip('ABCDEFGHI',['Hinge','Partition','Step','Sink','Mirror','Return','Setback','Machines','Latch'])],21,10.4,'lrr',cond=lambda i,r:i in (3,8))
    y=block(x,y,w,'Two origins','Face wall H and start at I by the entry. Face D and start at E by the mirror. On either wall, u increases to your right. Depth d runs toward you. Heights z are above the finished floor (AFF), from its high point.')
    y=block(x,y,w,'Take the finished dimensions','Record the narrowest finished width at plinth, worktop and cornice. Measure against the substrate that the case or filler will actually touch. Include new floor and wall build-ups once.')
    y=notice(x,y,w,'Survey hold','Model D exceeds the sketch by 3/4". I differs by 1/2". Recheck the step, diagonals and both door jambs. Reconcile the outline before ordering.')
    check(y)
    txt(43,64,'PLAN ORIGIN     /     H at top   •   D at bottom   •   Maximum model spans 127 1/2" × 97"   •   Ceiling 84 3/4"',9,'bold',GREY)
    page('A02','Operation','An aisle for working, one side at a time','Green outlines show travel limits. The dashed amber swing marks the main door. Allow for hands and the operator in addition to the figures below.','PLAN   1:15')
    drawing('A2',124,135)
    x,w=844,338
    y=table(x,661,[246,92],['Clear distance','Inches'],[
        ['Glass to B at the washer','37"'],['Glass to D deck','37 3/4"'],['Front plane to apron','37 1/4"'],['Glass to D pull, closed','37 3/8"'],
        ['Glass to utility pull, open','19 3/8"'],['Glass to hamper pull, open','18 3/8"'],
        ['H3 open pull to B','16 5/8"'],['H2 open pull to B','27 1/2"']],21,10.6,'lr',cond=lambda i,r:i in (5,6))
    y=block(x,y,w,'Stand beside the pull-out','The tightest opening on wall D is 97 - 35 1/2 - 22 3/4 - 19 - 1 3/8 = 18 3/8". The bar is included. Close a sorter before opening the dryer. Keep children clear of the extended rack.')
    y=block(x,y,w,'Carry a clean load','Park the entry door and fold H1 fully. Lift by the handles, then turn into the aisle. Test the full loaded basket and reach to the linen flap. The dashed lift area can cross the door swing.')
    y=block(x,y,w,'Check the actual doors','Tape out the front-loader doors open to the service angle. Prove loading, filter access, machine extraction and a clear exit. No appliance door radius has been assumed.')
    check(y)
    txt(43,67,'MEASURE TO THE FURTHEST HANDLE OR GLASS     /     These are working gaps. They do not certify an accessible route.',9.1,'bold',GREY)
def wall_h():
    page('H01','Wall H   /   elevation','From the entry to the dryer','Measure from wall I. The two tall cabinets span 33" after a 1/2" scribe. H3 steps forward to the appliance counter.','ELEVATION   1:12')
    drawing('H1',111,90)
    x,w=816,366
    y=rend(2,x,660,w,191,'Open inspection view. The three drawers are staggered to show their contents.')
    y=table(x,y+3,[122,117,127],['Component','Start u','Width'],[
      ['Entry filler','0','1/2"'],['H1  Baskets','1/2"','23"'],['H2  Tower','23 1/2"','10"'],['H3  Drawers','33 1/2"','11 1/4"'],
      ['Clear bay','44 3/4"','57"'],['H4  End','101 3/4"','3/4"'],['End scribe','102 1/2"','1/2"']],19.5,10.2,'lrr')
    y=block(x,y,w,'A clear opening, edge to edge','Allow 1" beside and between two 27" units, with centres at 59 1/4" and 87 1/4". A 39" underside allows 1" over a nominal 38" appliance. Both glass doors stand 2" beyond the worktop.',10.55,14.8)
    y=notice(x,y,w,'Protect the bay','Do not narrow the 57" opening or lower the underside. Include pads, levelling, hoses, exhaust and the required vibration gaps from the appliance manuals.',p=10.2)
    check(y)
    page('H02','Wall H   /   cupboard','H1    Clean loads ready to carry','Case 23" W × 22 1/4" D × 80 1/4" H on a 4" plinth. The closed face is 23 5/8" from H. The separate upper flap conceals the linen shelf.','1:12  /  1:8')
    label(47,649,310,'Case interior   /   1:12')
    drawing('H2',134,111)
    label(360,649,330,'Plan with both leaves folded   /   1:8')
    drawing('H2b',378,389)
    y=block(360,149,341,'Mark the shelf, then test the basket','Set both guides at u 13 7/8". Keep the rim between d 3" and 22". The 12" basket leaves 5 3/4" above it. No raised front lip.',10.4,14.3)
    check(y)
    x=747;w=435
    y=rend(11,x,661,w,196,'Slide the baskets straight out behind the folded pair. Use recessed handles.')
    y=block(x,y,w,'Shelf construction','Clear width 21 1/2". Fit 21" deep oak-faced shelves from d 1 1/4" to 22 1/4". Fix the base and the shelves at 17 1/2", 36", 54 1/2" and 77 1/4". Set the adjustable shelf at 65 1/2". Use locking pins on a 32 mm grid with twin rows 37 mm in from front and rear shelf edges.',10.85,15.3)
    y=block(x,y,w,'Doors and guide space','Hinge the left leaf at u 1 1/4", d 22 7/8". Fold at u 12 3/8". Keep the back of both leaves and the guide clear of shelf edges and flush LED profiles. Reserve 21 1/2" × 5" clear above the top shelf before lift fittings.',10.85,15.3)
    y=notice(x,y,w,'Prove the folded position','Two 16" W × 19" D × 12" H baskets include rims and handles. The nominal pull clears the basket by 0.70" at 85°. Check at least 1/2" on the fitted unit, including any stay or light channel.',p=10.3)
    check(y)
    page('H03','Wall H   /   pull-outs','H2    Supplies       H3    Tools and towels','Sections face the right side of the room. Wall at left, fronts at right. H2 shows tray tops. H3 leaders identify the target slide axes.','1:12  /  1:10')
    label(42,648,362,'H2   /   Section through the rack   /   1:12')
    drawing('H3',110,97)
    label(416,648,337,'H3   /   Section at u 39 1/8"   /   1:10')
    drawing('H3b',470,296)
    rend(15,416,232,337,147,'Tools on top, supplies in the middle and towels below.')
    x,w=808,374
    y=block(x,646,w,'H2  /  One moving assembly','The 10" case gives 8 1/2" inside. Allow a 7 3/4" wide cassette with two 3/4" spines. Six trays start at d 3 1/8" and finish at d 22 1/8". Each has 19" in depth and 7 1/4" between maple lips.')
    y=block(x,y,w,'Prevent racking','Carry both fronts on the same frame. Use a load-bearing bottom slide and top steady guide, with 20" travel and a positive end stop. Allow 2" below the cassette and 2 1/4" above. Keep the heavy containers at the bottom.')
    y=block(x,y,w,'H3  /  Leave the chase open','The drawer case begins 6 1/4" off H. Its 25 3/8" depth finishes at d 31 5/8". The rear of a 22" box is at d 9 3/4". Leave 3" between that box and the inside back. Stop the plinth short of services.')
    y=block(x,y,w,'Front settings','One pair of 22" runners per H3 box. Centre the three horizontal bars on the recessed fields. Match the drawer fronts at z 18" and 30". See F01 for pull axes and F03 for box dimensions.')
    y=notice(x,y,w,'Shop submittal','Confirm the moving weight plus contents and exact carrier geometry before sizing the tower rails. Do not set a deep screw through the ironing-board side.',p=10.2)
    check(y)

def board():
    page('H04','Wall H   /   accessories','Clear the rail before lowering the board','H coordinates are measured from I. Dimensions include the hanger in the 36" shirt length. Confirm the working height with the person who irons.','ELEVATION   1:9')
    drawing('H4',-65,-71)
    x,w=895,287
    y=rend(26,x,660,w,169,'Hangers parked over the dryer. The work surface sits at about 42".')
    y=block(x,y,w,'Board and pivot','39" × 14", with a replaceable heat-resistant cover. Pivot centre u 35 3/4", d 16", z 41 1/2". In plan the deployed width occupies d 9" to 23". Stowed tip z 80 1/2".',10.8,15.5)
    y=block(x,y,w,'Fixed attachment','Allow a reinforced 10" × 5" plate on the right face of the fixed H2 gable, d 11" to 21", z 40 3/4" to 45 3/4". Use an offset pivot. Keep the plate above the top and all bolts clear of the guide.',10.8,15.5)
    y=notice(x,y,w,'Test the sweep','The end cap is close to the arc. Prove 1/2" minimum free space to the full board and cover before boring. Use a locking prop, stow latch and heat pad.',p=10.2,lead=14)
    check(y)
    rule(42,155,855,155)
    block(42,130,384,'Black rail and supports','Use a 1 1/8" nominal metal tube at d 17", z 80 1/4". Set the two ceiling drops at u 47" and 100". Reinforce above the ceiling for a 35 lb distributed wet load. Add a centre drop only if required by the rated system.',10.1,14.1)
    block(456,130,406,'Hanging capacity','Allow about ten shirts at 5" spacing. Park garments at u 80" to 98" to iron. Keep the board cool and dry before folding it up. Provide a nearby protected outlet so the cord stays off the aisle and the sink.',10.1,14.1)
def wall_d():
    page('D01','Wall D   /   elevation','A sink on the drain line, with two sorters','Set out from E on the left. The niche centre is at 15 1/2". The drain and apron centre are at 15 1/4". Keep the existing 1/4" difference.','ELEVATION   1:12')
    drawing('D1',94,90)
    image(3,512,174,252,486)
    caption(512,157,252,'Closed elevation. Continuous horizontal pulls identify both laundry drawers and the shallow drawer above.')
    x,w=800,382
    y=table(x,660,[187,94,101],['Finished size','Model','Sketch'],[
      ['D wall from E to C','56 1/4"','55 1/2"'],['Left and right filler, each','1/2"','1/2"'],
      ['D1 case outside','29 1/2"','29 1/2"'],['D2 case outside','25 3/4"','25"'],
      ['Each hamper pitch','12 7/8"','12 1/2"'],['Finished hamper front','12 3/4"','12 3/8"'],
      ['Finished utility front','25 5/8"','24 7/8"'],['Hamper box outside','10 3/4"','10 3/8"'],
      ['Utility box outside','23 1/4"','22 1/2"'],['Oak width after joints','56"','55 1/4"']],22.3,10.3,'lrr',cond=lambda i,r:i in [0,3,5])
    y=block(x,y,w,'If the narrower width is confirmed','Hold the 30" allocation from E, including the left filler. Leave 1/2" at C. Subtract 30 1/2" from the measured width for D2. Halve D2 for the face pitch and deduct 1/8" per front.')
    y=block(x,y,w,'Reissue the affected pieces','Move the divider to the new midpoint, adjust the back, ties, plinth, utility box, both hamper boxes, fronts and pulls. Shorten the D rail and template the oak and tile to suit.')
    y=notice(x,y,w,'Keep both fillers','Width deductions assume the same fillers and drain. If the openings taper, casing interferes or the drain moves, recheck all three conditions together. Do not trim a painted front on site.',p=10.25)
    check(y)
    page('D02','Wall D   /   sink base','D1    Support the bowl and keep the trap accessible','Case 29 1/2" W × 21 3/8" D × 30 3/4" H. Outer bottom at 4" AFF. Face at d 22 3/4". Diagram shows the service zone and adjacent bearing projected.','SECTION   1:7')
    drawing('D2',205,113)
    x,w=566,616
    y=rend(19,x,657,w,238,'Two lift-out trays leave a clear path to the trap and shutoffs. Retain a removable toe skin.')
    w1=289
    yy=block(x,y,w1,'Basin and apron','Select the white ceramic DeerValley Perch DV-1K022, fluted side out. Allow 23.82" × 17.91" × 10.08". Set the rim at the cabinet top, z 34.75", and the base near 24.67". Fit the cradle to the delivered piece.',10.7,15.2)
    yy=block(x,yy,w1,'Bear on the case','Use two adjustable corrosion-resistant cradle rails and a rated cross-frame or sink maker’s kit. Load the doubled bearing zones by the gables down through the plinth to the floor. Size for the actual full bowl and service loads.',10.7,15.2)
    check(yy)
    xx=x+312
    zz=block(xx,y,304,'Plumbing envelope','Waste u 15 1/4", z 14". Model supplies u 11.97" and 18.53", z 18.6". Keep the back open between the rails. Prove trap removal, shutoff reach, sprayer-weight travel and cleanout access through the two front doors.',10.7,15.2)
    zz=block(xx,zz,304,'Service storage','Set two 8 1/2" × 14" × 2 1/2" trays at u 2" and 20", d 6", on the 4 3/4" floor. Fit a removable waterproof liner with raised sides. Trim tray depth only after the trap is fitted.',10.7,15.2)
    check(zz)
    notice(566,132,616,'Apron first','Fit 2.715" side cheeks and a 1.795" lower infill to the actual glazed profile. Both include a provisional 1/8" joint to the body. The cradle must carry the entire bowl load.',p=10.1,lead=13.5)
    selection()
    page('D03','Wall D   /   laundry drawers','D2    Two loads below one utility drawer','Case 25 3/4" W × 21 3/8" D × 30 3/4" H at the model width. This section shows the inner boxes with the three blue fronts removed.','ELEVATION   1:5')
    drawing('D3',64,103)
    x,w=537,645
    y=rend(23,x,660,w,240,'Lights and darks lift out separately. Set the handles high on the lower fronts and centre the upper pull on the utility drawer.')
    y=table(x,y,[120,103,105,97,101,119],['Function','Opening','Box W','Inside W','Box D','Travel'],[
        ['Lights','11 3/4"','10 3/4"','9 3/4"','20"','19"'],
        ['Darks','11 3/4"','10 3/4"','9 3/4"','20"','19"'],
        ['Utility','24 1/4"','23 1/4"','22 1/4"','18"','18"']],21,10.4,'lrrrrr')
    yy=block(x,y,307,'A centred divider','The 3/4" divider runs from z 4 3/4" to 27 7/8", centred at u 42 7/8". Fit the horizontal tie above to z 28 5/8". Keep that upper space full width.',10.65,15.25)
    yy=block(x,yy,307,'An offset box','The lower boxes sit 3/16" closer to the divider than the pull centres. Set the pulls from the finished faces. Adjust the boxes independently.',10.65,15.25)
    check(yy)
    xx=x+330
    zz=block(xx,y,315,'Lift-out liners','Choose two washable, ventilated bags or soft-sided bins, each no larger than 9" W × 16" D × 17 1/2" H over the rim. Provide recessed grips. The smaller wall option leaves just 9 3/8" inside.',10.65,15.25)
    zz=notice(xx,zz+4,315,'Try a full load','At full travel, locate the liner from d 24 3/8" to 40 3/8". This clears the utility pull by 1/4". Use a removable rear spacer and test a straight lift with a full bag.',p=10.1,lead=14.1)
    check(zz)
    page('D04','Wall D   /   niche','Keep the original recess and its oak shelves','The existing opening stays centred at u 15 1/2". Survey the depth at all four corners. Dimension strings show the unfinished opening and shelf underside datums.','ELEVATION   1:7')
    drawing('D4',117,-251)
    x,w=553,289
    y=block(x,646,w,'Original opening','Allow u 4" to 27", sill 40", head 82" and 11 1/4" depth behind wall D. Preserve the existing lined aperture. Confirm the back tile and retained trim before sizing oak.')
    y=block(x,y,w,'Clear oak','Use a 5/8" sill and two 7/8" fixed shelves. Allow 22 3/4" width and 10 3/8" shelf depth. Set the front edges 3/8" behind D. Give the sill a small fall toward the sink. Seal all edges before fitting.')
    y=block(x,y,w,'A light under each level','Recess three 22.2" warm LED channels near the front edges, under both shelves and at the head. The labelled clear heights assume flush lenses. Conceal low-voltage feeds in the side trim.')
    y=block(x,y,w,'Casing','Price 1 1/8" legs, 1" rails and a fine painted bead. Return black edging outside the casing. The sill projects 1/2" in front of D. Protect the four-inch band above the deck.')
    check(y)
    x,w=881,301
    y=rend(40,x,660,w,422,'Ivory ribs frame the blue fluted inset. Keep the rail and tap clear of shelf access.')
    y=notice(x,y,w,'Shower on the other side','Locate framing and the membrane before fixing. Use concealed side supports into verified dry backing. Do not penetrate the shared wet wall. Check the tap handle and spout swing under the first shelf.',p=10.2)
    check(y)

def tops():
    page('C01','White oak   /   work surface','H    The folding counter and service hatch','The 69" × 33 1/2" design footprint includes a 1/8" allowance at the tall side and the back. The end stops on H4 at u 102 1/2".','PLAN   1:9')
    drawing('C1',-113,572)
    x,w=881,301
    y=block(x,642,w,'Net top after fitting','68 7/8" × 33 3/8" × 1 1/4". Set top at z 40 1/4", underside at 39". The nose is 1" ahead of H3. Carry the staves parallel to the long front edge. Ease the nose to a 1/8" radius and break other visible edges to 1/16".',10.65,15)
    y=block(x,y,w,'Keep the shutoffs visible','From H, form an open notch from u 41" to 61" and d 0" to 5 1/2". This starts 7 3/8" from the net left edge. Round the inside corners, seal every cut and transfer valve positions from the wall.',10.65,15)
    y=block(x,y,w,'One lift-off cover','Make the lid, two cheeks and apron as one removable part. Nominal top at 42 3/4". The 19 7/8" lid allows 1/16" at each end. Use recessed finger grips and discreet clips on the solid shoulders. Match the grain to the 2 1/2" upstand.',10.65,15)
    y=notice(x,y,w,'Demonstrate access','Lift the cover without disturbing tile or sealant. Reach both valves and unplug the washer with the machines installed. Increase the opening if actual fittings require it.',p=10.15,lead=14.3)
    check(y)
    rule(42,232,851,232)
    x,w=42,385
    y=block(x,207,w,'A self-supporting span','Support the oak on H3 and H4. Price a recessed metal stiffener near the leading edge and a wall ledger split around the hatch, fixed to verified blocking. Preserve the full 57" × 39" opening. Nothing bears on either machine.',10.65,15)
    check(y)
    caption(x,y+3,w,'Submit the support section, connection loads and movement detail for review. Remove machines independently from the front.')
    y=block(458,207,390,'Control deflection','For pricing, allow a distributed 100 lb folding load and a separate 50 lb local load at the front. Target midspan deflection no greater than 1/8". Confirm with the support supplier and the countertop maker. Do not sit or stand on this top.',10.65,15)
    check(y)
    caption(458,y+3,389,'No fixed crosspiece through the hose or exhaust route. Prove levelling-foot and rear service access before installation.')
    page('C02','White oak   /   sink deck','D    Template around the actual bowl','Plan from the sink side. The dashed line marks the D1 / D2 joint. Symbols on the rear bridge are coordination centres only.','PLAN   1:6')
    drawing('C2',86,565)
    x,w=855,327
    y=rend(36,x,659,w,181,'Kingston Brass Heritage KS1270AXBS in matte black.')
    y=block(x,y,w,'Fit after the cast bowl','Use one oak blank 56" × 23 5/8" × 1 1/4" at model width, with 1/8" at each side and rear. Set z 36", underside 34 3/4". The 1" nose overhangs the fronts. Set the apron 1/2" proud at d 24.25".',10.7,15.1)
    y=block(x,y,w,'Thin sections need backing','Allow a 3.8" strip left of the opening. Support it on an isolated gable cleat. Protect the 6.795" net rear bridge from split-out. Keep a transport brace until the top is fully bearing.',10.7,15.1)
    y=notice(x,y,w,'Four holes through the oak','Dry-fit the bridge and 60" spray hose. The 2" inlet shanks leave 3/4" below the oak before washers and nuts. Confirm engagement or order approved extensions. Check sweep, sill and local approvals.',p=10.2,lead=14.4)
    link(sources['P9'][2],x,y,'Faucet dimensions',10)
    link('https://www.kingstonbrass.com/products/kingston-brass-ks1270axbs-matte-black',x+144,y,'Product and installation',10)
    check(y)
    x=42;w=765
    y=table(x,215,[183,135,121,326],['Feature','u from E','d from D','Action'],[
      ['Provisional U-cut','3.925 to 26.575','6.92 to 23.75','Trace the bowl. Approve the reveal on W01.'],
      ['Hot and cold inlets','11 1/4" and 19 1/4"','3"','8" centres. Allow 2 1/8" diameter feet.'],
      ['Centre foot and feed','15 1/4"','3"','9 1/16" reach. Outlet at d 12 1/16", z 46".'],
      ['Side spray','23 3/4"','3"','Allow a 2" flange. Verify all bores on the kit.']],21.5,10.3,'llll')
    caption(x,y+4,w,'Seal every bore before assembly. Use manufacturer-approved gaskets and a flexible, non-staining perimeter seal. Allow for cross-grain movement. No dry joint or exposed wood edge may collect standing water.')
def faces():
    page('F01','Fronts and pulls','Every face and handle position','Width and height are net finished dimensions. u and z locate the centre of the bar. X and Y start at the finished lower left corner of each front as viewed.','DETAIL   1:4')
    rows=[]
    for f in fronts:
        F=lambda value:inch(value) if value is not None else '-'
        typ=('P01' if f['cc']==P['short'] else 'P02')+' '+f['axis'] if f['cc'] else 'None'
        rows.append([f['id'],f['label'],F(f['width']),F(f['height']),typ,F(f['u']),F(f['v']),F(f['dx']),F(f['dy'])])
    y=table(42,657,[51,148,80,82,74,87,83,84,84],['ID','Face','Width','Height','Bar','u','z AFF','X','Y'],rows,24,10.4,'llrrlrrrr')
    y=block(42,y,360,'Profile and reveal','Use 3/4" moisture-resistant paint-grade HDF. Route a 3/16" recessed field with 2 1/8" flat rails and stiles and a 1/4" eased inner bead. Keep the pull feet clear of the bevel. Balance the coating on both faces.',10.6,15.2)
    y=block(42,y,360,'One rule for all edges','Inset each front 1/16" on its pitch, giving a 1/8" shared joint. Seal the backs, edges and machining. H1a has no handle. H2b is fixed to H2a’s carriage.',10.6,15.2)
    check(y)
    y=block(427,299,381,'Top Knobs Amwell in Flat Black','P01  /  M2630. Four bars, nominal 5 1/16" centres and 5 7/16" overall. P02  /  M2631. Seven bars, nominal 6 5/16" centres and 6 11/16" overall. Both project 1 3/8" with 3/8" × 1/2" feet.',10.6,15.2)
    y=block(427,y,381,'Set the jig from a sample','H = horizontal. Locate holes at X ± half the measured centres, both at Y. V = vertical. Hold X and mark Y ± half the measured centres. Verify each bar on a test piece. Use a backer to prevent tear-out.',10.6,15.2)
    check(y)
    drawing('F1b',878,142)
    caption(856,79,327,'* Catalogue spacing is rounded. Drill from the approved part. The illustrated face is D2a at the model width.')

def hardware():
    page('F02','Fittings and fixings','Operating hardware and mounting points','Quantities cover the complete installation. P01 and P02 are selected pulls. Other hardware is a pricing basis to be matched to the final moving weights and substrates.')
    rows=[[a,str(b)+' '+c,d,e,t] for a,b,c,d,e,t,_ in fittings[:24]]
    y=table(42,659,[57,90,158,359,476],['Ref','Qty','Use','Selection or functional basis','Installation and verification'],rows,18.05,10.35,'lllll')
    yy=block(42,y,357,'H1a + H1b  /  Fold left','Allow four rated pivot positions and four fold joints at z 8", 26", 48", 72" plus matched guides, anti-pinch detail and damping. Budget 40 lb for the pair with trim. Weigh both leaves. Submit ratings for an 11" × 72 3/8" leaf before ordering.',10.25,14.6)
    yy2=block(427,y,350,'H1c  /  Top lift','Pivot at z 83" on the front plane. Set the stay pair near u 3 1/2" and 20 1/2". At 88° the pull has about 0.53" below the ceiling. Test a full-size flap with the actual crown, pull and counterbalance. Keep the upper shelf usable.',10.25,14.6)
    yy3=block(807,y,374,'D1  /  Side-hinged pair','Outer hinges at z 7 1/8" and 19 1/2". Nominal 11/16" overlay per side. Select cup offset, boring depth and plates together using the maker’s table. Limit both doors to 80° with a rated stay. Test against E and D2.',10.25,14.6)
    check(min(yy,yy2,yy3))
    page('F03','Boxes and runners','Size the drawer boxes to the actual slide','All six slide sets are side mounted, with the cabinet rail centres shown as installation targets. Each maple box includes a 1/2" applied bottom.','INCHES')
    rows=[]
    for b in boxes:
        f=next(f for f in fronts if f['id']==b['id'])
        delta=b['x']-f['u']
        rows.append([b['id']]+[inch(b[k]) for k in ('opening','width','depth','height','x','bottom','runner','travel')]+[('+' if delta>0 else '')+inch(delta)])
    y=table(42,654,[65,113,108,95,103,124,122,124,101,185],['ID','Opening','Box W','Box D','Box H','Axis u','Base AFF','Slide AFF','Travel','Box minus pull u'],rows,25,11,'lrrrrrrrrr')
    caption(42,y+5,1090,'Base AFF is the underside of the box. Slide AFF is a target 1 1/4" above that datum. The drawer maker’s hole pattern sets individual screw locations. Positive u is toward the right.')
    y=420
    sections=[
      ('Build each box square','Use 1/2" maple plywood throughout. Sides run through. Ends fit between them. Rebate or dowel at the shop’s discretion, keeping the outside dimensions. Glue and mechanically secure the bottom. Support the full perimeter. Round exposed corners and seal the upper end grain.'),
      ('Fit the slides','Allow 1/2" per side for the 8450FM family. Use an 18" pair at D2c, three 22" pairs at H3 and two 20" pairs with an approved 19" travel stop for the hampers. A 100 lb rating is a hardware class. Size to box, front and contents together.'),
      ('Fix the fronts','Use four adjustable front connectors per drawer, two near each side, and non-marking stops. Provide upper ties to restrain the tall hamper fronts. Keep connector hardware clear of the liner, slides and bar screws. Leave adjustments accessible from inside.')]
    for xx,(head,s) in zip([42,430,820],sections):
        yy=block(xx,y,354,head,s,10.9,15.6)
        check(yy,242,'runner notes')
    rule(42,241,1182,241)
    block(42,216,353,'H3  /  Recessed-field pulls','Use two 3/16" matching spacers per H3 pull if the full 1 3/8" face projection is desired. Bed the feet evenly. Select M4 screw length after measuring the face, shim and box-end stack. Verify engagement and no bottoming out.',10.75,15.4)
    block(430,216,354,'D2  /  Check the width rating','The upper box is 23 1/4" wide behind a 25 5/8" front. Confirm the supplier accepts the wider overlay and applied load. For each 20" hamper, require an approved 19" stop or a matched alternate. Do not modify a slide in the field.',10.75,15.4)
    notice(820,229,362,'Test loads for the quote','Allow contents of 25 lb per hamper and per deep H3 drawer, 15 lb in each shallow drawer, and 45 lb distributed over the H2 rack. The nominal H2 timber alone weighs about 56 lb. Verify the actual loading against supplier limits and secure the tall cases against tipping.',p=10.45,lead=15.1)
def materials():
    page('M01','Palette and specifications','Slate blue, warm white and clear oak','Screen colours identify the design intent. Approve sprayed and sealed samples in the room at 2700 K before making doors. MR means moisture resistant.')
    tones=[('#50788E','HARBOUR BLUE','#50788E   /   satin'),('#C4925B','WHITE OAK','#C4925B   /   tone'),('#232628','FLAT BLACK','#232628   /   metal'),('#E6DFD3','SHOJI WHITE','SW 7042   /   trim'),('#54768B','NICHE BLUE','#54768B   /   tile')]
    for i,(tone,a,b) in enumerate(tones):
        x=42+230*i
        box(x,583,220,75,tone)
        c=INK if i in [1,3] else WHITE
        txt(x+13,620,a,10.8,'bold',c)
        txt(x+13,599,b,10.3,'text',c)
    y=table(42,561,[40,145,213,382],['ID','Location','Substrate','Finish and edge treatment'],mats,22.6,10.15)
    x,w=854,328
    y2=rend(34,x,561,w,184,'Keep both cabinet runs the same blue. The grain runs along the folding edge.')
    y2=block(x,y2,w,'Paint and metal','Use a cabinet-grade catalysed waterborne primer and two-component polyurethane topcoat from one compatible system. Target 20 ± 5 gloss units at 60°. Spray doors on both faces. Match black rails and faucet to an approved Amwell sample.',10.55,14.5)
    y2=block(x,y2,w,'Architectural finishes','Shoji White SW 7042 on walls, ceiling, door and trim. Use a washable matte wall paint, flat ceiling and satin millwork enamel. Keep movement joints clear of paint.',10.55,14.5)
    check(y2)
    yy=block(42,y-1,368,'Core and edge quality','Price stable multi-ply panels with a moisture-resistant bond, balanced veneers and low-emission certification for interior use. Confirm actual panel caliper, including coating. Allow 1 mm matching edges on concealed stock and 2 mm on exposed fronts of shelves. Use moisture-resistant adhesive.',10.6,14.9)
    zz=block(440,y-1,375,'Paint sample','Submit a 12" square sprayed sample with a corner of the routed profile and the actual bar pull. Approve coverage in the recess and on the edge. Seal every machining pass, including cup bores and screw penetrations. Keep touch-up paint and the formula on site.',10.6,14.9)
    check(min(yy,zz))
    notice(42,137,774,'Oak approval','Select straight, pale, rift or quartered white oak with continuous, colour-matched staves. Approve a full-thickness sample with a sealed cut end and eased edge. Match the H1 shelf veneer and niche pieces to the same sample.',False,p=10.3,lead=14.4)
    page('M02','Finish extents','Coordinate the tile joints with the cabinetry','Allow the thickness of the tile, mortar and backer in each finished plane. Use a common horizontal datum at each change between travertine and fluting.')
    y=rend(27,42,659,559,206,'H   /   Warm travertine-look porcelain with a thin black separator and an ivory ribbed upper field.',ay=.56)
    rend(28,623,659,559,206,'D   /   Return the splash on both sides. Continue deep blue fluting across the niche back only.')
    areas=[
      ['H lower','u 33.5 to 102.7','42.8 to 60.25','Travertine look',69.2*17.45/144],
      ['G side','d 0 to 33.5','40.25 to 60.25','Travertine look',33.5*20/144],
      ['H upper','u 33.5 to 102.7','60.25 to 82.2','Ivory fluting',69.2*21.95/144],
      ['D lower','56.25 less recess','36 to 57','Travertine look',(56.25*21-23*17)/144],
      ['D sides × 2','d 0 to 23.75','36 to 57','Travertine look',2*23.75*21/144],
      ['D upper','56.25 less recess','57 to 84.75','Ivory fluting',(56.25*27.75-23*25)/144],
      ['Recess','u 4 to 27','40 to 82','Blue fluting',23*42/144],
      ['Floor','Full footprint','Finished datum','Medallion tile',67.9]]
    rows=[r[:-1]+[f'{r[-1]:.2f}'] for r in areas]
    y=table(42,407,[109,146,130,158,80],['Face','Run (in)','z AFF (in)','Material','Net ft²'],rows,22.1,10.3,'llllr')
    y=block(42,y,618,'Allow for matching and cuts','These are elevations before shelf, trim or adhesive deductions. Recalculate from the field layout and round to full boxes. Start with 15% extra for the pattern and fluted cuts. A 24" × 24" floor tile at that allowance suggests 20 pieces. Check the full cut map before purchase.',10.65,15.25)
    check(y)
    x,w=703,479
    y=block(x,397,w,'Material and pattern','Use matte porcelain approved for a wet laundry floor. Specify four blue-grey floral medallions per nominal 24" square ivory field. Centre the primary motif in the aisle. Dry-lay to avoid slivers at the step, entry and visible perimeter. Continue beneath appliances and plinths.',10.75,15.2)
    y=block(x,y,w,'Vertical finishes','Price a warm, vein-cut travertine-look porcelain panel, nominal 6 mm, horizontal grain, and satin fluted porcelain, nominal 8 to 10 mm. Match a rib pitch near 1 1/8". Build out the substrate so the tile faces finish evenly. Black exposed edge profiles must match the actual thickness.',10.75,15.2)
    y=block(x,y,w,'Grout and edges','Start with 1/8" floor joints and 1/16" wall joints for rectified material only where the maker permits. Use warm grey stain-resistant grout and compatible flexible sealant at the deck, movement joints and changes of plane. Keep the service cover removable.',10.75,15.2)
    check(y)

def systems():
    page('X01','Trade coordination','Light the work surfaces and keep services reachable','Ceiling positions are shown looking down in the same orientation as A01. Coordinates use the named wall. Lighting is a proposed layout pending joists and duct locations.','PLAN   1:15')
    drawing('X1',106,135)
    x,w=824,358
    y=table(x,658,[76,76,68,57,81],['Light','Wall','u','d','Level'],[
       ['A','H','18"','47"','60%'],['B1','H','52"','27"','100%'],['B2','H','87"','27"','100%'],
       ['B3','D','14"','22"','100%'],['B4','D','43"','22"','100%']],20,10.1,'llrrr')
    y=block(x,y,w,'Ceiling and task lights','Five 3" diffused, dimmable recessed lights. Specify 2700 K, CRI 95 or higher, nominal 850 lm and a 90° beam. Separate the entry and task dimmers. Check glare on the glass and mirror with both rails loaded.',10.65,15.05)
    y=block(x,y,w,'H worktop services','Reserve water box u 43" to 55", z 34" to 41". Washer power near u 58", z 37 1/2". Dryer power near u 76", z 14". Exhaust centre u 92", z 9". Verify all positions and rated circuits against the selected pair.',10.65,15.05)
    y=block(x,y,w,'Door and ironing power','Keep the switch on I accessible, about 5 1/4" from the latch toward H, z 48". The outlet on B is about 36" from A at z 47". Have the electrician provide an iron outlet within reach of the board, clear of its sweep.',10.65,15.05)
    y=notice(x,y,w,'Exhaust and water','Prove the actual wall-to-glass dimension with a compliant metal duct, approved transition and uncrushed hoses. Verify the standpipe, drain, shutoffs and leak protection with the plumber.',p=10.18,lead=14)
    check(y)
    txt(42,69,'A   /   ENTRY     •     B1 TO B4   /   TASKS     •     AMBER LINES   /   CONCEALED LIGHTS     •     BLACK LINES   /   HANGING RAILS',8.85,'bold',GREY)
    page('X02','Wall E and electrical','An illuminated arch between the two runs','Face E. The dryer is to the left beyond F. The sink return is on the right. Measure the towel rail and drying sockets from the D corner.','ELEVATION   1:12')
    drawing('X2',92,100)
    image(42,538,144,270,511,ax=.5)
    caption(538,127,270,'The warm perimeter light is independent of the ceiling lights. Conceal the supply behind the mirror.')
    x,w=843,339
    y=block(x,644,w,'Mounting the mirror','30" W × 66" H, 15" radius arch, 1 1/2" projection. Set the bottom 10" from the floor and the spring line at 61". Centre on the 39" opening, leaving 4 1/2" each side. Provide rated safety backing and a removable hanger secured into backing.',10.8,15.25)
    y=block(x,y,w,'Rails and towel','Set the removable D tube at z 78 1/2", d 16", with opposed sockets anchored in blocking. Confirm the cut between finished cheeks. Leave at least 26" to the nominal high point of the tap. Set towel fixings d 7.7" and 16.3" from D at z 58.6".',10.8,15.25)
    y=block(x,y,w,'Concealed linear lighting','Use six diffused 24 V channels at 2700 K. H valance length 68" from u 34" to 102", lens at z 82.2". Two H1 verticals from z 7" to 73" at d 19". D has three lengths near 22.2". Provide a door sensor at H1 and separate dimming at the work zones.',10.8,15.25)
    y=notice(x,y,w,'Electrical coordination','Specify listed equipment rated for the location. Size ventilated drivers for the strip load plus spare capacity. Give the electrician accessible boxes and driver locations outside wet areas. Confirm local circuit and shock protection requirements.',p=10.15,lead=14.1)
    check(y)

def stock():
    settings=[
      ('Tall bank and machine wall','H1 to H4, including cupboard shelves, the cassette, entry scribe, cornice and task-light housing.',
       'The basket shelves use oak veneer. H2.5 through H2.7 form the moving cassette. Check the purchased carrier before cutting those parts.'),
      ('Sink run and recess','D1 and D2 cases, service trays, apron trim, fillers and niche casing. Widths assume the 56 1/4" wall.',
       'For the narrower site option, reduce D2 horizontal spans by 3/4", relocate the central web and reissue both drawers and plinth. Recheck the toe lengths.'),
      ('Plinths and removable kicks','Fit sealed ladder bases first. The H2 support drops below the usual 4" toe height to admit its bottom carrier.',
       'The H1 ladder continues under H2. The lowered web and supports carry the slide bed. Treat a substituted carrier and its plinth as one coordinated change.'),
      ('Boxes, oak and removable parts','H3a is lowest. D2h combines both hamper boxes. D2c is the shared utility drawer. Worktop sizes are net rectangular blanks before cutouts.',
       'Use the finished face schedule on F01. Cutting allowances for saw kerfs, long stock, end trimming, joinery, grain selection, edge build-up and scribing belong to the fabricator.')]
    for i,(rows,items) in enumerate(zip(stocks(),settings)):
        head,cap,memo=items
        page('S0'+str(i+1),'Stock schedule   /   '+str(i+1)+' of 4',head,cap,'NET INCHES')
        # The two face dimensions follow the CAD axes with thickness removed.
        def directions(q):
            a=[q[j] for j in ['width','depth','height']]
            return ' × '.join([d for j,d in enumerate('WDH') if j!='udz'.index(q['axis'])])
        lines=[[q['id'],q['label'],q['mat'],str(q['qty']),directions(q),inch(q['l']),inch(q['w']),inch(q['t']),q['note']] for q in rows]
        y=table(42,657,[76,153,63,48,70,92,92,69,477],['ID','Component','Stock','Qty','Axes','A','B','T','Fitting note'],lines,19.25 if len(lines)>20 else 23.5,10.55,'llcccrrrl')
        y=para(42,y,1127,memo,10.65,15.3,INK,'bold')
        check(y,108,'parts list')
        rule(42,104,1182,104,GRID)
        txt(42,82,'READING THE SCHEDULE',9.4,'bold',GOLD)
        para(210,83,762,'W = along the wall, D = depth, H = vertical. A and B follow the two listed axes. T is the third dimension. Finished extents include edge banding. See M01 for stock codes. These dimensions precede joint deductions.',9.75,13.8,GREY)
        txt(1182,80,str(sum(t['qty'] for t in rows))+' PARTS',11,'bold',DARK,'right')

def selection():
    page('W01','Selected fixture   /   D1','DeerValley Perch    DV-1K022','White glazed ceramic with a reversible apron. Install the fluted face toward the room. Keep the oak deck, black bridge tap and separate side spray.','SELECTED SINK')
    x,w=42,589
    y=rend(47,x,660,w,294,'Planner view of the selected bowl. The actual casting governs fluting, taper and corner radii.')
    y=table(x,y,[213,376],['Manufacturer table','Use for coordination'],[
      ['Outside W × D × H','23.82" × 17.91" × 10.08"'],
      ['Bowl W × D × H','22.40" × 16.50" × 9.06"'],
      ['Empty weight / outlet','73 lb  /  nominal 3 1/2" basket drain'],
      ['Base / inside clear','29 1/2" exterior  /  28" clear between gables'],
      ['Apron setback from E','u 3.34" to 27.16", centred at 15.25"'],
      ['Front projection','1/2" past oak, 1 1/2" past doors'],
      ['Bowl axis in depth','d 15.295" before checking the outlet casting']],23,10.8)
    link(sources['P6'][2],x,y,'Manufacturer and sizes',10.35)
    link(sources['P7'][2],x+181,y,'Installation guide',10.35)
    link(sources['P8'][2],x+334,y,'Wayfair Canada listing',10.35)
    caption(x,y-22,w,'Reference price C$309 on the maker’s Canadian site, 28 Dec 2026. Confirm delivery, tax, logo position, approvals and the included grid and drain when ordering.')
    x,w=673,509
    y=block(x,645,w,'Why it fits','The listing gives a minimum 26.18" cabinet. The installation guide asks for 3" more than the casting width, or 26.82" using the nominal sink. D1 is 29.5" wide. The 28" clear interior leaves 2.09" per side of the nominal shell to arrange supports. Neither hamper has to shrink for this sink.')
    y=block(x,y,w,'Support the bowl independently','Provide corrosion-resistant front-to-back bearing members beside the bowl. The rectangular water envelope is about 14.5 US gal, roughly 121 lb. Allow 73 lb dry plus water and accessories. Price a complete frame rated for at least 300 lb. Verify fasteners, connections and the path to the floor.')
    y=block(x,y,w,'Set the rim level with the cabinet','Set z 34.75" at the rim under the 1.25" deck. Use the apron-front installation in the maker’s guide. Dry-fit the real bowl, square the frame, shim to full bearing and confirm the tap and waste connections. Make the wood opening only after checking the fit.')
    y=block(x,y,w,'Approve the reveal','Centre the opening on u 15.25". A preliminary 1/8" reveal each side of the 22.40" bowl gives 22.65" across. At the back, d 7.045" less 1/8" gives d 6.92". Trace front shoulders and all corners in person. Confirm sealant, rim contact and reveal with the installer.')
    y=notice(x,y,w,'No stock template','The title, specification table and dimension graphic round differently. Use the SKU. Never transfer the online rectangular cutout size to this open-front oak top.',p=10.3,lead=14.5)
    check(y)
def wood():
    page('C03','Construction   /   timber and assembly','Oak that can move without loosening the cases','Use these targets to price the timber work. The cabinetmaker must detail movement, fastening and field joints for the site humidity and the selected products.')
    y=rend(34,42,659,556,196,'Front edge and upper grain on H. Finish the underside with the same care as the show face.')
    rend(46,626,659,556,196,'Deck and front shoulders at the sink. Protect the exposed end grain at every change of direction.')
    for x,w,parts_ in [
      (42,351,[('01    Select and condition','Use kiln-dried North American white oak, straight rift or quartered grain, no open defects or end joints. Rip continuous 1 1/2" to 3" staves. Balance growth orientation. Match colour before bonding. Use a wet-service adhesive approved for the timber and finish.'),
        ('02    Check moisture','Condition the milled stock where it will be installed. Target about 6 to 9% moisture content in a conditioned interior, adjusted for the local equilibrium. Record both faces. Close up only when measurements are stable. Avoid forced drying by the machines.')]),
      (426,354,[('03    Seal every face','Sand uniformly to the coating maker’s specified grit. Use a compatible isolator and water-resistant two-component clear polyurethane system rated for counters. Target a natural satin near 15 gloss units at 60°. Follow spread rates and cure times. Test a water drop on an offcut.'),
        ('04    Protect the wet cuts','Ease edges before coating. Flood-seal end grain, all holes, underside edges and the service hatch. Allow full cure before fitting. Use compatible neutral-cure sanitary silicone on clean, dry surfaces. Do not leave an open capillary gap at the apron.')]),
      (813,369,[('05    Allow cross-grain movement','Locate each top at a rear datum and let the nose move. Use stainless washer-head screws or clips in slots along the depth. Allow fasteners near corners, then about 12" to 16" apart at supports. Limit screw penetration to 3/4" into a 1 1/4" top. Avoid the cutout, plumbing and steel.'),
        ('06    Check the slot length','Allow 3/8" total travel as a pricing minimum at the front. With a 3/16" shank that means at least a 9/16" long slot. Recalculate from grain and seasonal humidity. Cover the slot with a suitable washer and leave it free to slide. Support the rim without rigidly bonding the full deck.')])]:
        q=y-6
        for a,b in parts_:q=block(x,q,w,a,b,10.9,15.45)
        check(q,126,'oak blocks')
    notice(42,134,1140,'In use','Wipe pooled water promptly. Keep wet detergent bottles on trays and hot irons on a heat-resistant rest. Inspect the sink joint and any exposed wood twice a year. Renew failed sealant or finish before water can enter. Keep the removable service cover free.',False,p=10.3,lead=14.4)

def quality():
    page('Q01','Workmanship and installation','Tolerances for the quote','Proposed shop and installation targets. Confirm them in the contract. Product limits, safety requirements and the approved hardware templates govern wherever tighter.')
    rows=[
     ['Case W, D, H','±1/16" per assembled case','No accumulated error into a door, appliance bay or filler.'],
     ['Squareness','Diagonals differ by 1/16" max on bases, 1/8" on tall cases','Check the front and back before installing slides.'],
     ['Level and plumb','Within 1/16" in 36" and 1/8" along each run','Measure at the working face. Shim at supports.'],
     ['Fronts','Width and height ±1/32" after finish','Test for bow before hinging and after acclimation.'],
     ['Shared reveal','1/8" nominal ±1/32"','Leave 1/16" at each paired edge before adjustment.'],
     ['Adjacent faces','Flush within 1/32". Horizontal lines within 1/16" per run.','Test open and closed. Clear the adjacent pull at every position.'],
     ['Pull centres','Locate within 1/32" of the approved axis','Actual sample controls hole spacing. Gang-drill from one datum.'],
     ['Slide pockets','Aim for parallel within 1/32" over the full slide','Use the specific slide maker’s side clearance and hole pattern.'],
     ['Top bearing plane','Within 1/16" over 48" and 1/8" overall','Shim to continuous bearing. No rocking or machine contact.'],
     ['Oak','Thickness ±1/32". Leading edges within 1/16" of line.','Avoid seams. If approved, keep lippage at or below 1/64".'],
     ['Dry scribe','Visible gap 1/16" maximum after fitting','Separate the flexible countertop joint from this dry trim limit.'],
     ['Wet joints','Start at 1/8" and size to sealant and movement needs','Continuous seal, no voids. Respect primer and cure times.'],
     ['Machine bay','57" wide × 39" high minimum pricing allowance','No minus tolerance. Increase if the selected pair requires it.'],
     ['Casting and deck','Field trace only','Do not apply cabinet tolerances to the ceramic or tap holes.']]
    y=table(42,654,[170,441,529],['Item','Typical target','Acceptance check'],rows,22.7,10.55)
    sections=[
     ('01   Set out and assemble','Mark the high point, locate studs, isolate utilities and dry-fit the plinths. Seal cuts before placing them. Install H1 and H2 upright in sections. A prebuilt 84 1/4" tower with its plinth cannot tip up beneath this ceiling. Verify the delivery route.'),
     ('02   Anchor and template','Join adjacent gables with through-connectors clear of runners. Place one pair near each end and another pair at mid-height on tall cases. Anchor to verified blocking at upper and lower rails. Install the wet frame, dry-fit the sink and template the tops.'),
     ('03   Finish and commission','Install sealed tops, tile, edge trims and flexible joints. Allow coatings to cure before connecting services. Set doors and pulls from a common datum. Test full travel and loaded movement. Record the measurements and sign the release sheet.')]
    for x,(head,copy) in zip([42,431,819],sections):
        q=block(x,y-3,355,head,copy,10.75,15.4)
        check(q,145,'installation')
    notice(42,140,1140,'Fixings depend on the wall','For pricing, allow two structural fixing points per available rail and additional tall-side restraints near the head. The installer must confirm the substrate, anchor type, spacing, embedment and load capacity. Avoid the shower membrane, concealed wiring, plumbing and air ducts.',False,p=10.45,lead=14.4)

    page('Q02','Survey and release','Field record for the cabinetmaker','Record finished dimensions and identify the person who took them. Enter the minimum measured D width in the workbook to recalculate the sorter. Reissue affected shop sheets before release.')
    rows=[
      ['H  /  width from I','103"','Plinth','At counter','At head','Tapers and diagonals'],
      ['D  /  from E to C','56 1/4" or 55 1/2"','Plinth','At counter','At rail','Allow for finishes'],
      ['I  /  latch to H','37" or 36 1/2"','At floor','At switch','At head','Jamb and strike'],
      ['Ceiling above H','84 3/4"','Entry','Tower','Dryer','Low obstruction'],
      ['Door and path','30" × 80"','Clear W','Clear H','Swing','Basket carry test'],
      ['Niche','23" × 42" × 11 1/4"','Width','Height','Depth','Sill z and framing'],
      ['Plumbing on D','u 15 1/4"   z 14"','Waste','Hot','Cold','Valve reach'],
      ['Apron DV-1K022','23.82 × 17.91 × 10.08','Max W','Max D','Overall H','Rim, flare and outlet'],
      ['Bridge tap + spray','KS1270AXBS','4 centres','Deck limit','Bore gauge','Escutcheon and sweep'],
      ['Washing machine','27" × 38" assumed','Model','W × H','Installed D','Door open and hoses'],
      ['Dryer','27" × 38" assumed','Model','W × H','Installed D','Duct and inlet'],
      ['H services','See X01','Water box','Outlets','Vent','Access test'],
      ['Case and anchor','See Q01','Substrate','Blocking','Anchor type','Safe drilling zones']]
    x=42;y=654;col=[192,185,164,164,164,271]
    table(x,y,col,['Location','Allowance','Reading 1','Reading 2','Reading 3','Field note / reference'],[],header=24)
    y-=24
    for i,r in enumerate(rows):
        x=42;h=31.2
        for j,(w,s) in enumerate(zip(col,r)):
            box(x,y-h,w,h,PALE if j==0 else CLAY if j==1 and i in (1,2,9,10) else WHITE,GRID,.48)
            txt(x+8,y-(19.2 if j<2 else 11),s,10.1 if j<2 else 8.15,'bold' if not j else 'text',DARK if j<2 else GREY,maxw=w-14)
            x+=w
        y-=h
    y-=26
    for i,s in enumerate(['Survey reconciled','Samples approved','Hardware mocked up','Utilities cleared','Drawings revised']):
        x=42+i*229
        box(x,y-1,10,10,None,DARK,.7)
        txt(x+18,y,s,10.45,'bold',DARK)
    y-=54
    for x,s in [(42,'Installer and date'),(428,'Cabinetmaker and date'),(815,'Owner and date')]:
        rule(x,y,x+345,y,DARK,.8)
        txt(x,y-16,s,10,'text',GREY)
    caption(42,77,1120,'Attach signed site notes, templates, service drawings and the approved shop revision. The owner’s signature records design acceptance. The fabricator remains responsible for field fit and hardware installation.')

    page('Q03','Price, handover and sources','What to include in the quotation','Return separate allowances for millwork, equipment, supports, site work and installation. Record the selected supplier, model, lead time, warranty and exclusions for each.')
    y=table(42,659,[55,85,131,359,510],['ID','Qty','Location','Fixtures and electrical scope','Check'],[[a,str(b)+' '+c,d,e,t] for a,b,c,d,e,t,_ in fittings[24:]],20.6,10.5)
    y-=4
    yy=block(42,y,351,'Cabinetmaker','Include site survey, coordinated shop drawings, painted sample, all stock, drawer boxes, moving hardware, pull drilling, templates, concealed supports, installation, adjustments and touch-up. List any requested alternate separately.',10.75,15.4)
    yy=block(42,yy,351,'Trade allowances','Separate blocking and patching, tile and waterproofing, electrical and drivers, plumbing and testing, exhaust, delivery and haul-away. The appliances remain owner selections. Confirm who supplies each fixture.',10.75,15.4)
    check(yy,193,'quote')
    yy=block(430,y,354,'Acceptance tests','Run a loaded cycle to check vibration and noise. Demonstrate shutoff access, filter removal, trap service and machine extraction. Fill and drain the sink under supervision. Inspect every joint for leaks. Test the hose weight, mixer swing and LED dimming.',10.75,15.4)
    yy=block(430,yy,354,'Handover','Cycle all fronts ten times under representative loads. Test the stow latch, lift stays, hamper stops, basket carry and ironing arc. Supply finish schedules, spare parts, repair instructions, manuals, serial numbers and warranty contacts.',10.75,15.4)
    check(yy,193,'handover')
    x=823
    y0=title(x,y,359,'Product references')
    y0=caption(x,y0+1,354,'Open a link for the manufacturer or supplier. References checked 28 Dec 2026. Verify local stock and suitability.')-6
    for key in sorted(sources):
        a,b,url=sources[key]
        txt(x,y0,key,9.4,'bold',GOLD)
        link(url,x+28,y0,a+'   /   '+b,9.6)
        y0-=19.5
    check(y0,171,'links')
    rule(42,176,1182,176)
    block(42,151,542,'Files for coordination','Fleur-Cabinets.step uses millimetres. It separates the closed cabinetry from the bowl, tap, supports, baskets, liners, ironing board and appliance envelopes. H runs along +X and D along -X. Y increases from D to H. Z measures height. Hardware envelopes are simplified.',10.3,14.35)
    block(626,151,553,'Drawing limits','Fleur-Joinery.dxf uses inches in model space at 1:1. Each figure has its own origin. Dimensions are editable lines and text. The STEP and DXF omit machining allowances, fastener bores and engineered shop detailing. Send the approved field revision with the order.',10.3,14.35)

if __name__=='__main__':
    from verify import verify
    verify()
    start()
    for chapter in [opening,room,wall_h,board,wall_d,tops,wood,faces,hardware,materials,systems,stock,quality]:
        chapter()
    assert len(tableOfContents)==len(set(a for a,b in tableOfContents))==30
    finish()
    assert not warnings
