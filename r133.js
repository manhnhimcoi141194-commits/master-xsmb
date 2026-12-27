(()=>{const E=(t,s)=>{let e=document.createElement(t);if(s)e.textContent=s;return e};let root=document.querySelector('#panel-settings')||document.querySelector('.compact-settings');if(!root)return;let box=E('details');box.append(E('summary','Quản lý bộ lọc tháng'));let m=E('input');m.type='month';m.value=next(rows[+$('day').value][0]).slice(0,7);let a=E('textarea');a.rows=5;a.placeholder='01:123678/5';let status=E('small');function show(){let data=royalMonthTables(),x=data[m.value];a.value=Object.prototype.hasOwnProperty.call(data,m.value)?Object.entries(x||{}).sort().map(([d,r])=>d+':'+r).join('\n'):m.value==='2026-12'?december.join('\n'):'';status.textContent=a.value?'Có dữ liệu · '+a.value.split('\n').length+' ngày':'Chưa có quy tắc — không dùng tháng cũ'}m.onchange=show;let save=E('button','Lưu bộ lọc tháng');save.onclick=()=>{if(!/^\d{4}-\d{2}$/.test(m.value))return alert('Chọn tháng');let o={};for(let line of a.value.trim().split(/\n/).filter(x=>x.trim())){let z=line.trim().match(/^(\d{2}):(\d{6})\/(\d)$/);if(!z||new Set(z[2]).size!==6||+z[1]<1||+z[1]>new Date(+m.value.slice(0,4),+m.value.slice(5),0).getDate()||o[z[1]])return alert('Dòng không hợp lệ: '+line);o[z[1]]=z[2]+'/'+z[3]}let data={...royalMonthTables(),[m.value]:o};try{localStorage.setItem(royalMonthKey,JSON.stringify(data))}catch(e){return alert('Không lưu được')}show();sync(true)};box.append(m,a,save,status);root.append(box);show();
function syncPA41(){
 for(const id of ['panel-pa','panel-a']){
 const p=$(id);if(!p)continue;const bar=p.querySelector('.royal-option-bar');if(!bar)continue;
 let collapse=p.querySelector('.pa41collapse'),wrap=p.querySelector('.pa41bar');
 if(!collapse){collapse=E('details');collapse.className='pa41collapse';collapse.append(E('summary','Bộ lọc V2 PRO'));bar.before(collapse);collapse.append(bar)}
 if(!wrap){wrap=E('div');wrap.className='pa41bar';bar.before(wrap);wrap.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px;padding:4px 6px';
 for(const [k,name] of [['on','V2 PRO · PA1 & 2D-A mới'],['cham','Chạm tháng'],['total','Tổng tháng']]){
 const l=E('label'),c=E('input');c.type='checkbox';c.dataset.pa41=k;l.style.cssText='display:flex;align-items:center;gap:7px;min-height:42px;margin:0';c.onchange=()=>{pa41[k]=c.checked;try{localStorage.setItem('royalPA2441',JSON.stringify(pa41))}catch{}sync(true)};l.append(c,document.createTextNode(name));wrap.append(l)}
 wrap.append(E('small'))}
 collapse.querySelector('summary').textContent='V2 PRO · '+(pa41.on?'Bật':'Tắt')+(pa41.on&&pa41.cham?' · Chạm':'')+(pa41.on&&pa41.total?' · Tổng':'');
 bar.style.display=pa41.on?'none':'';
 for(const c of wrap.querySelectorAll('input')){c.checked=pa41[c.dataset.pa41];c.parentElement.style.display=c.dataset.pa41==='on'||pa41.on?'flex':'none'}
 const note=wrap.querySelector('small');note.style.width='100%';note.textContent='';
 if(pa41.on){const d=next(rows[+$('day').value][0]),l=rpLearn(d);note.textContent='12 kỳ '+(l.a??'—')+' · 24 kỳ '+(l.b??'—')+' · '+(l.count<24?'Thiếu lịch sử, chỉ dùng V2':l.t===null?'Không đồng thuận, giữ V2':'Loại tổng '+l.t)+((pa41.total||pa41.cham)&&!royalMonthRule(d)?' · Thiếu bảng tháng':'')}
 }}
function syncCEPro(){
 const host=document.querySelector('.ceinputs'),filter=host?.querySelector('.tailfilter');if(!filter)return;
 const src=$('src').value,top=/^TOP\d+$/.test(src),pa=/^(PA1\.0[1-6]|F(?:[5-9]|10))$/.test(src);
 let bar=host.querySelector('.ce-pro-bar');if(!bar){bar=E('div');bar.className='ce-pro-bar';filter.before(bar)}
 bar.hidden=!top&&!pa;
 const separate=top?rpConfig.enabled:pa&&pa41.on;
 const legacy=host.querySelectorAll('[data-royal-option]');
 for(const c of legacy)c.parentElement.style.display=separate?'none':'';
 const note=host.querySelector('.royal-option-note');if(note)note.style.display=separate?'none':'';
 if(bar.hidden)return;
 const cfg=top?rpConfig:pa41,active=top?cfg.enabled&&cfg.mode==='pro':cfg.on,signature=[src,active,cfg.enabled,cfg.mode,cfg.cham,cfg.total].join('|');if(bar.dataset.state===signature)return;bar.dataset.state=signature;bar.replaceChildren();
 function check(label,checked,change){const l=E('label'),c=E('input');c.type='checkbox';c.checked=checked;c.onchange=()=>{change(c.checked);try{localStorage.setItem(top?'royalTop2440':'royalPA2441',JSON.stringify(cfg))}catch{}sync(true)};l.append(c,document.createTextNode(' '+label));bar.append(l)}
 check('V2 PRO · '+(top?'TOP 2D':'PA1 / 2D-A'),active,v=>{if(top){cfg.enabled=v;if(v)cfg.mode='pro'}else cfg.on=v});
 if(top&&cfg.enabled&&!active){bar.append(E('small','TOP đang dùng lọc riêng: '+(cfg.mode==='v2'?'V2 gốc':'Không lọc V2')));check('Dùng lọc chung',false,v=>{if(v)cfg.enabled=false})}
 if(active){check('Chạm tháng',cfg.cham,v=>cfg.cham=v);check('Tổng tháng',cfg.total,v=>cfg.total=v)}
}
function sync(redraw){ensureBars();syncPA41();syncCEPro();let month=royalMonthActive(),v2=royalV2Active(),d=next(rows[+$('day').value][0]);document.querySelectorAll('[data-royal-option]').forEach(c=>c.checked=c.dataset.royalOption==='month'?month:v2);document.querySelectorAll('.royal-option-note').forEach(e=>e.textContent=royalMonthNote(d));try{let value=JSON.stringify({month,v:$('v').value});if(localStorage.getItem(royalOptionKey)!==value)localStorage.setItem(royalOptionKey,value)}catch{}if(redraw){window.dispatchEvent(new Event('royal-options-change'));render()}}
function attach(c){c.onchange=()=>{if(c.dataset.royalOption==='month')$('dec').checked=c.checked;else if(c.checked)$('v').value='V2';else if(royalV2Active())$('v').value='OFF';sync(true)}}
function ensureBars(){for(let id of ['panel-pa','panel-a']){let p=document.getElementById(id);if(!p||p.querySelector('.royal-option-bar'))continue;let bar=E('div');bar.className='royal-option-bar';for(let [k,name] of [['v2','V2'],['month','Bộ lọc tháng']]){let l=E('label'),c=E('input');c.type='checkbox';c.dataset.royalOption=k;l.append(c,document.createTextNode(' '+name));bar.append(l)}let note=E('small');note.className='royal-option-note';bar.append(note);p.insertBefore(bar,p.children[1]||null)}}ensureBars();document.addEventListener('change',e=>{let c=e.target;if(!c.matches?.('[data-royal-option]'))return;e.stopPropagation();if(c.dataset.royalOption==='month')$('dec').checked=c.checked;else if(c.checked)$('v').value='V2';else if(royalV2Active())$('v').value='OFF';sync(true)},true);document.querySelectorAll('[data-royal-option]').forEach(c=>c.onchange=null);$('dec').onchange=$('v').onchange=()=>sync(true);$('day').addEventListener('change',()=>sync(false));window.addEventListener('storage',e=>{if(e.key===royalOptionKey){try{let o=JSON.parse(e.newValue||'{}');$('dec').checked=o.month===true;$('v').value=o.v||'OFF'}catch{}sync(true)}else if(e.key===royalMonthKey){show();sync(true)}});let old=render;render=function(){old();sync(false)};sync(true);
})();
