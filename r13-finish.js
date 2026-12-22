(()=>{'use strict';
const panel=document.querySelector('.capital');if(!panel)return;
const config=document.querySelector('#capDate')?.closest('details');
const lo=[...panel.children].find(e=>e.querySelector('summary')?.textContent.includes('GHI LÔ'));
const xi=panel.querySelector('.xien-panel');
const targets=[['de','GHI ĐỀ',config],['lo','GHI LÔ',lo],['xien','GHI XIÊN',xi]].filter(x=>x[2]);
if(!targets.length)return;
const bar=document.createElement('div');bar.className='r13-tabs';bar.setAttribute('role','group');bar.setAttribute('aria-label','Loại ghi vé');
let active='';
function select(key){
 if(!targets.some(x=>x[0]===key))return;
 active=key;panel.dataset.capEntry=key;
 for(const [id,,target] of targets){target.hidden=id!==key;target.open=id===key}
 for(const b of bar.children){const selected=b.dataset.capEntry===key;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))}
 window.dispatchEvent(new CustomEvent('royal-cap-entry-change',{detail:{kind:key}}));
}
for(const [key,label] of targets){let b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.capEntry=key;b.onclick=()=>select(key);bar.append(b)}
const old=panel.querySelector('.r13-tabs');if(old)old.replaceWith(bar);else{const h=panel.querySelector('h2');if(h)h.after(bar);else panel.prepend(bar)}
// If old app code did not tag the two bars, they still belong exclusively to Ghi đề.
for(const e of panel.querySelectorAll(':scope > .capmode'))e.dataset.capScope='de';
select(targets.some(x=>x[0]==='de')?'de':targets[0][0]);
})();
