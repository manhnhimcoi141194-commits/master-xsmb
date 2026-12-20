/* Compact, accessible two-level picker. Existing selects remain the data model. */
(function(g){
'use strict';
function makePicker(select,groups,{label='Nhóm phương án',compact=false}={}){
 const E=(t,c,txt)=>{let e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
 const box=E('div','royal-pick'),head=E('button','royal-pick-head'),grid=E('div','royal-pick-grid'),types=E('div','royal-pick-types');
 const button=(txt,fn)=>{let b=E('button','royal-pick-btn',txt);b.type='button';b.onclick=fn;return b};
 head.type='button';head.setAttribute('aria-label',label);head.setAttribute('aria-expanded','false');
 grid.hidden=true;
 const enabled=v=>{let o=Array.from(select.options).find(o=>o.value===String(v));return !!o&&!o.disabled};
 const current=()=>groups.find(([,items])=>items.some(([v])=>String(v)===select.value))||groups[0];
 const validItems=items=>items.filter(([v])=>enabled(v));
 function choose(v){if(!enabled(v))return;const changed=select.value!==String(v);select.value=String(v);grid.hidden=true;sync();if(changed)select.onchange?.()}
 function sync(){
   const group=current();if(!group)return;
   head.textContent=group[0]+(grid.hidden?'  ▾':'  ▴');head.setAttribute('aria-expanded',String(!grid.hidden));
   grid.replaceChildren(...groups.map(([name,items])=>{const b=button(name,()=>choose(items.find(([v])=>String(v)===select.value&&enabled(v))?.[0]??validItems(items)[0]?.[0]));b.disabled=!validItems(items).length;b.setAttribute('aria-pressed',String(name===group[0]));return b}));
   types.replaceChildren(...group[1].map(([v,name])=>{const b=button(name,()=>choose(v));b.disabled=!enabled(v);b.setAttribute('aria-pressed',String(String(v)===select.value));return b}));
   types.hidden=!compact&&group[1].length===1;
 }
 head.onclick=()=>{grid.hidden=!grid.hidden;sync()};
 select.hidden=true;select.className+=(select.className?' ':'')+'royal-pick-native';
 if(!compact)box.append(head,grid);box.append(types);box.royalSync=sync;sync();return box;
}
g.royalGroupedPicker=makePicker;
})(globalThis);
