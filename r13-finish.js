(()=>{'use strict';
const panel=document.querySelector('.capital');if(!panel)return;
const config=document.querySelector('#capDate')?.closest('details');
const lo=[...panel.children].find(e=>e.querySelector('summary')?.textContent.includes('GHI LÔ'));
const xi=panel.querySelector('.xien-panel');
const head=panel.querySelector('#royal-head-capital');
const widths=[...panel.querySelectorAll(':scope > .capmode')].find(e=>[...e.querySelectorAll('button')].some(b=>b.textContent==='4D'));
const summaryBox=[...panel.children].find(e=>e.querySelector(':scope > summary')?.textContent.startsWith('VỐN & WIN'));
const targets=[['de','GHI ĐỀ',config],['lo','GHI LÔ',lo],['xien','GHI XIÊN',xi]].filter(x=>x[2]);
if(!targets.length)return;
const bar=document.createElement('div');bar.className='r13-tabs';bar.setAttribute('role','group');bar.setAttribute('aria-label','Loại ghi vé');
bar.style.setProperty('grid-template-columns','repeat(3,minmax(0,1fr))','important');
let active='de',headMode=false;
function paint(){
 const showHead=active==='de'&&headMode;
 panel.dataset.capEntry=active;panel.dataset.deKind=showHead?'head':'tail';
 for(const [id,,target] of targets){target.hidden=id!==active||(id==='de'&&showHead);target.open=!target.hidden}
 for(const e of panel.querySelectorAll('[data-cap-scope="de"]'))e.hidden=active!=='de'||(showHead&&e!==widths);
 if(widths)widths.hidden=active!=='de';
 if(head){head.hidden=!showHead;head.open=showHead}
 if(summaryBox)summaryBox.hidden=showHead;
 for(const b of bar.children){const selected=b.dataset.capEntry===active;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))}
 if(headButton){headButton.classList.toggle('active',showHead);headButton.setAttribute('aria-pressed',String(showHead))}
 window.dispatchEvent(new CustomEvent('royal-cap-entry-change',{detail:{kind:active}}));
}
let headButton=null;
if(widths&&head){
 widths.classList.add('royal-de-kinds');widths.after(head);
 headButton=document.createElement('button');headButton.type='button';headButton.textContent='Đề đầu';
 for(const b of widths.querySelectorAll('button')){const prior=b.onclick;b.onclick=function(e){headMode=false;prior?.call(this,e);paint()}}
 headButton.onclick=()=>{headMode=true;paint()};widths.append(headButton);
}
for(const [key,label] of targets){let b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.capEntry=key;b.onclick=()=>{active=key;paint()};bar.append(b)}
const old=panel.querySelector('.r13-tabs');if(old)old.replaceWith(bar);else{const h=panel.querySelector('h2');if(h)h.after(bar);else panel.prepend(bar)}
for(const e of panel.querySelectorAll(':scope > .capmode'))e.dataset.capScope='de';
active=targets.some(x=>x[0]==='de')?'de':targets[0][0];paint();
window.addEventListener('royal-tab-change',()=>{if(!panel.hidden)paint()});
})();
