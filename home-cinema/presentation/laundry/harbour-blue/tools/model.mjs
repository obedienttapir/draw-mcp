// Read exactly the same functions that the offline planner uses.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const files=['00-core','46-laundry-plan','46-laundry-styles','46-laundry-surfaces','46-laundry-millwork'];
const source=files.map(k=>readFileSync(new URL('../../../../src/js/'+k+'.js',import.meta.url),'utf8'))
  .join('\n').replace(/^import .*$/gm,'');
const expression=`state.laundryDesign='fleur';state.fleurFinish='harbour';state.fleurCupboard='baskets';
const f=laundryFit(laundryDesign());
JSON.stringify({issue:harbourMillwork(),alternate:harbourMillwork(laundryTape.D),model:f,
  room:laundry,tape:laundryTape,panels:fleurPanels(f),palette:fleurFinish()})`;
console.log(runInNewContext(source+'\n'+expression,{matchMedia:()=>({matches:false}),navigator:{maxTouchPoints:0}}));
