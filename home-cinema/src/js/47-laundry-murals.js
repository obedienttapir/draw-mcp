// Art for the porcelain panels. The stems, vein lines, petals and fruit are
// drawn in layers so a small frieze and a full mural can share one palette.
function fleurIllustration(g,r,id){
  const mist=id==='mist',fig=id==='fig';
  const ink=mist?'#34587b':fig?'#654044':'#384c39';
  const accent=mist?'#637f9f':fig?'#9e4654':'#61754a';
  const greens=mist?['#bbcfd6','#7698af','#517798','#294f79']:
    fig?['#c7b1a2','#a78979','#925457','#704458']:['#c2c69b','#90a16b','#68855d','#466147'];
  const gold=mist?'#bf9951':fig?'#c78644':'#a27332';
  function paint(d,fill,stroke=ink,lw=1){
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p);}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.lineJoin='round';g.lineCap='round';g.stroke(p);}
  }
  function place(x,y,k,a,draw){
    g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);draw();g.restore();
  }
  function bead(x,y,rx,ry,col){
    g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.fill();
  }
  function shade(x1,y1,x2,y2,...colors){
    const c=g.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((col,i)=>c.addColorStop(i/(colors.length-1),col));return c;
  }
  function leaf(x,y,a,s){
    place(x,y,s,a,()=>{
      const i=Math.floor(r()*3),bend=10+r()*20;
      const d='M0 0 Q-62 -72 5 -163 Q'+(69+bend)+' -67 0 0Z';
      paint(d,shade(-22,-80,34,-80,greens[i],greens[i+1]),ink+'b0',1.2);
      paint('M0 0 Q-13 -65 5 -163 Q-62 -72 0 0Z','#ffffec3a',null);
      paint('M0 3 Q-13 -65 5 -163',null,'#fffbddc0',1.7);
      for(let j=1;j<10;j++){
        const y=-11.5*j-4,x=-4+Math.cos(j*.58)*2;
        for(const sign of [-1,1]){
          const v=sign*Math.sin(j*.275+.25)*(sign>0?36:21);
          paint('M'+x+' '+y+' q'+v*.68+' -13 '+v+' -29',null,sign>0?ink+'73':'#fffcd97a',.94);
        }
      }
    });
  }
  function twig(x,y,k,a){
    place(x,y,k,a,()=>{
      paint('M0 0 Q20 -107 0 -257',null,ink,3.75);
      for(let i=0;i<6;i++)
        leaf(8*Math.sin(i*.56),-i*38-35,i%2?.56+i*.14:-.64-i*.12,.56+.24*r());
      leaf(0,-239,-.2,.53);
    });
  }
  function flower(x,y,k,a=0){
    place(x,y,k,a,()=>{
      const layers=fig?2:3;
      for(let ring=0;ring<layers;ring++){
        const count=(fig?8:13)-ring*2;
        for(let i=0;i<count;i++)place(0,0,1-ring*.24,(i+.14*r())*Math.PI*2/count+ring*.38,()=>{
          const col=mist?['#daeaf1','#a6c9dd','#6385a6','#30527c']:['#f6dace','#d8837c','#ac4c62','#762943'];
          const tint=shade(0,-152,9,1,'#fffcf1',col[Math.floor(r()*2)],col[ring+1],col[3]);
          const outline=fig?'M0 0 C-65 -34 -84 -108 -13 -158 C28 -151 67 -72 0 0Z':
            'M0 0 C-47 -29 -66 -110 -43 -128 Q-45 -149 -17 -144 Q0 -176 21 -150 C82 -165 71 -46 0 0Z';
          paint(outline,tint,ink+'c0',1.75);
          for(let j=-4;j<=4;j++){
            const end=10*j;
            paint('M0 0 Q'+(end*1.21-3)+' -60 '+(end-3)+' '+(-140+Math.abs(j)*8+r()*13),null,
              j%2?accent+'86':'#fffbe6b5',1.35);
          }
          paint('M1 0 Q31 -41 34 -74 Q26 -19 1 0Z','#fffdee91',null);
        });
      }
      bead(0,0,24,20,ink);
      for(let i=0;i<49;i++){
        const a=i*2.4,d=12+r()*29,u=Math.cos(a)*d,v=Math.sin(a)*d*.83;
        paint('M0 0 L'+u+' '+v,null,gold,1.6);
        bead(u,v,2.8,3.7,i%3?gold:'#fff1bd');
      }
    });
  }
  function blossom(x,y,k){
    place(x,y,k,r()*3,()=>{
      for(let j=0;j<5;j++)place(0,0,1,1.257*j,()=>{
        paint('M0 0 Q-43 -43 -11 -58 Q23 -77 21 -36 Q17 -11 0 0Z','#fff9e7',accent,1.7);
        paint('M0 0 L-3 -36 M0 0 L9 -26',null,gold,1.5);
      });
      bead(0,0,10,10,gold);
    });
  }
  function lemon(x,y,k,a){
    place(x,y,k,a,()=>{
      paint('M0 0 Q-9 17 -40 21 C-121 55 -117 195 -29 236 Q-21 241 -12 257 Q-7 268 7 255 C44 220 96 211 104 136 Q114 27 0 0Z',
        shade(-90,80,95,130,'#c7802f','#f8c850','#ffe097','#e7ac34'),gold,2.5);
      for(let j=0;j<410;j++){
        const t=r()*Math.PI*2,d=Math.sqrt(r());
        bead(d*91*Math.cos(t),125+d*107*Math.sin(t),1.4,2,j%2?'#fffaaf8e':'#bb6e3261');
      }
      paint('M0 -9 Q25 -9 35 26 L0 12 L-29 29 L-15 2Z',greens[3],ink);
    });
  }
  function bird(x,y,k){
    place(x,y,k,-.07,()=>{
      paint('M-12 117 L-34 191 L-3 197 M45 123 L49 189 L74 193',null,ink,5);
      for(let n=0;n<3;n++)place(136,64,1,n*.095,()=>{
        paint('M0 0 Q172 60 340 97 Q321 133 14 73Z',greens[3-n%2],ink,3);
        paint('M0 22 L308 98',null,'#eaf1ec',2);
      });
      paint('M-132 -43 C-167 -91 -119 -163 -39 -141 Q-3 -137 23 -98 Q48 -54 128 5 L254 127 Q107 145 47 164 C-77 182 -153 90 -132 -43Z',
        shade(27,-137,-6,168,ink,greens[2],greens[0],'#fff7e9'),ink,3.5);
      paint('M-132 -53 Q-93 -31 -78 6 Q-57 31 -56 55 Q-132 38 -132 -53Z','#fcf5dd',null);
      paint('M-142 -78 L-221 -66 L-137 -50Z',gold,ink,3);
      bead(-85,-82,14,14,'#fffae5');bead(-85,-82,11,11,'#172838');bead(-89,-87,3.6,3.6,'#ffffff');
      paint('M-32 4 Q25 -92 144 17 L250 109 Q68 127 -32 4Z',greens[3],ink,3);
      for(let i=0;i<7;i++)place(10+i*10,-23+i*7,1-i*.065,i*.062,()=>{
        paint('M0 0 Q51 -26 177 94 Q51 42 0 0Z',greens[i%3],greens[3],2);
        paint('M12 1 Q88 31 147 76',null,'#fbf7eda9',1.9);
      });
      for(let i=0;i<60;i++){
        const x=-87+r()*100,y=46+r()*75;
        paint('M'+x+' '+y+' q6 9 12 4',null,'#6986a2b0',1.5);
      }
    });
  }
  return {twig,flower,blossom,lemon,bird,leaf,branch:(d,w=6)=>paint(d,null,ink,w)};
}

// Compose the main branch to the right of the existing opening. The mural
// itself is one cut sheet. Its UVs continue above and beside the shelves.
function fleurGarden(id){
  const w=laundry.edges.D,h=laundry.ceiling-36;
  return fleurCeramic(id+' garden',(g,r)=>{
    g.fillStyle={mist:'#f4f5ee',laurel:'#f7efdb',fig:'#f6e5d4'}[id];g.fillRect(0,0,w,h);
    g.translate(27,0);g.scale((w-27)/1000,h/1510);
    const {branch,twig,flower,blossom,lemon,bird,leaf}=fleurIllustration(g,r,id);
    branch('M-1000 930 Q-760 705 -861 455 Q-931 223 -777 61',6);
    twig(-835,670,.89,-.6);twig(-867,418,.89,.57);twig(-878,271,.83,-.3);
    branch('M1052 144 C826 293 815 386 551 363 Q220 272 39 441',8);
    twig(668,363,.95,.69);twig(254,349,.81,-.6);twig(436,339,.81,.22);
    twig(712,330,.89,2.12);twig(948,238,.86,.08);
    if(id==='laurel'){
      branch('M1014 846 Q682 1111 511 852 C416 742 281 635 82 712 M550 969 Q298 864 277 1080',11);
      twig(697,956,1.07,-.35);twig(505,849,.76,-1.3);twig(933,897,.97,.26);
      twig(331,984,.68,-2.14);twig(382,742,.81,-.31);twig(224,689,.71,-1.2);twig(511,871,1.02,1.77);
      for(const args of [[116,391,.74,.3],[342,331,1,-.33],[680,345,.94,.5],[892,253,.77,-.33],
        [175,698,.86,.23],[379,725,.96,-.4],[819,907,.8,-.5]])lemon(...args);
      for(const args of [[248,326,.58],[576,312,.76],[820,401,.71],[90,765,.68],[502,854,.76],
        [717,875,.5],[673,924,.67],[924,633,.81],[-870,541,.72]])blossom(...args);
    }else{
      branch('M1058 1370 C605 1290 861 1075 473 938 C307 883 259 641 9 685',12);
      branch('M530 960 Q727 821 968 869 M307 806 Q325 929 196 1031 Q99 1135 44 1492',6);
      twig(722,1172,.99,1.53);twig(673,1080,.83,-1.44);twig(776,855,.64,.55);
      twig(256,958,.88,-.74);twig(128,1121,.79,1.17);twig(135,706,.75,.09);
      twig(825,1284,1.01,.58);twig(497,951,.55,-2.91);twig(303,819,.74,-1.39);
      if(id==='mist'){
        branch('M530 960 Q612 851 758 865',6);
        twig(430,940,.56,-1.94);twig(168,1233,.71,1.96);
        bird(612,738,.72);
        flower(346,337,1.01,-.2);flower(550,1001,1.17,.65);flower(896,501,.72);
        flower(98,773,.72);flower(955,1288,1.02,.52);
        for(const p of [[694,383],[211,901],[693,1070],[864,777],[159,475],[-871,549]])blossom(...p,.73);
      }else{
        branch('M686 1072 Q806 818 584 620 Q483 560 478 337',7);
        twig(683,967,1.02,-.16);twig(619,701,.82,.32);
        for(const [x,y,s] of [[303,281,1.39],[763,375,.73],[131,632,1.08],[534,587,.88],[805,825,1.34],
          [356,937,1.04],[632,1120,.91],[940,1326,1.25],[-817,721,.87]])flower(x,y,s,r());
        for(const p of [[503,809],[111,1080],[696,403],[558,354],[601,1064]])blossom(...p,.71);
      }
      for(const [x,y,a] of [[147,1420,.4],[79,1340,-.39],[796,636,1.42],[528,445,2.58]])leaf(x,y,a,.6);
    }
  },[w,h],.41);
}
function fleurFrieze(){
  return fleurCeramic('Delft sprigs',(g,r,w,h)=>{
    g.fillStyle='#f7f6eb';g.fillRect(0,0,w,h);
    g.fillStyle='#365f87';
    for(const y of [.15,.33,h-.4,h-.22])g.fillRect(0,y,w,.067);
    const {twig,flower}=fleurIllustration(g,r,'mist');
    for(let j=0;j<6;j++){
      g.save();g.translate(j*6,0);
      g.fillStyle='#c2c2b6';g.fillRect(0,0,.075,h);
      g.translate(3,3);g.scale(.013,.013);
      twig(0,14,.75,-1.04);twig(0,20,.75,1.97);flower(0,-12,.93);
      g.restore();
    }
  },[36,6],.29);
}
