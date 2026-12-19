(()=>{
'use strict';
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date());
const E=(tag,text)=>{let e=document.createElement(tag);if(text!=null)e.textContent=text;return e};
const btn=(t,f)=>{let b=E('button',t);b.type='button';b.onclick=f;return b};
const combo=(a,k)=>k===0?[[]]:a.flatMap((n,i)=>combo(a.slice(i+1),k-1).map(b=>[n,...b]));
const names=['BTL','STL','TỨ THỦ V7','XIÊN 2 V7','XIÊN 3','XIÊN 4'],rates=[0,0,17,65,188],main=[0,1,2,3];
const uniq=a=>[...new Set((a||[]).filter(n=>/^\d{2}$/.test(n)))];
const fmt=n=>n.toLocaleString('vi-VN'),signed=n=>(n>0?'+':'')+fmt(n);
let data=[],partial={},signature='',worker,archive=[],locks={},topOpen=-1,liveOpen=-1,loadStatus='Đang tải dữ liệu MASTER',unit=1000;
const STORAGE='royal.module.1';
function readStore(){try{return JSON.parse(localStorage.getItem(STORAGE)||'{}')||{}}catch{return {}}}
locks=readStore().locked||{};
const top=E('section'),mainStatus=E('small'),topGrid=E('div'),topDetail=E('div'),references=E('div'),actions=E('div');
top.className='u243-top';top.id='royal-tu-thu-inline';topGrid.className='u243-main';topDetail.className='u243-detail';actions.className='u243-actions';references.className='u243-reference';
top.append(E('h3','♛ TỨ THỦ LÔ PRO'),mainStatus,topGrid,topDetail,references,actions);
const panel=E('section'),grid=E('div'),detail=E('div'),status=E('small'),footer=E('small');
panel.className='u241-score u243-live';detail.className='u241-detail';footer.className='u242-total';panel.append(E('h3','ROYAL LIVE SCORE'),status,grid,footer,detail);
grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px';
const sets=r=>[...(r.lo||[]),...(r.xi||[])];
function row(raw){if(!raw)return null;return {...raw,...locks[raw.date],z:raw.z||partial[raw.date]}}
function stats(r,a,i){a=uniq(a);let h=a.map(n=>(r.z||[]).filter(x=>x===n).length),w=a.filter((n,j)=>h[j]),k=i<3?0:i-1;return {h,w,k,won:k?combo(w,k):[],all:k?combo(a,k):[],total:h.reduce((a,b)=>a+b,0)}}
function describe(r,a,i){let c=stats(r,a,i),hit=c.k?c.won.length:c.w.length;return {c,hit,st:hit?'TRÚNG':r.z?.length===27?'TRƯỢT':'ĐANG CHỜ'}}
function copy(str){if(navigator.clipboard?.writeText)navigator.clipboard.writeText(str).catch(()=>prompt('COPY',str));else prompt('COPY',str)}
function txt(a,i){return i<3?a.join(' '):combo(uniq(a),i-1).map(x=>x.join('-')).join('\n')}
function chips(a,h=[],show=false){let g=E('div');g.className='u241-chips u243-chips';uniq(a).forEach((n,j)=>{let b=E('span',n+(show&&h[j]?' ×'+h[j]:''));if(h[j])b.className='u241-hit';g.append(b)});return g}
function moneyText(c,u=unit){let cost=c.all.length*u,pay=c.won.length*u*rates[c.k];return 'Vốn '+fmt(cost)+' · Nhận '+fmt(pay)+' · Lãi/lỗ '+signed(pay-cost)+' VND'}
function detailsInto(box,r,i){
 let a=sets(r)[i]||[],{c,st}=describe(r,a,i);box.append(E('h4',names[i]+' · '+st),chips(a,c.h,true));
 if(c.k){box.append(E('p',c.won.length+'/'+c.all.length+' bộ trúng · '+c.total+' nháy'),E('p',r.z?.length===27?moneyText(c):'Vốn dự tính: '+fmt(c.all.length*unit)+' VND · '+fmt(unit)+'/bộ'));let pre=E('pre',(c.won.length?c.won:c.all).map(x=>x.join('-')).join('\n'));box.append(pre)}
 else box.append(E('p',c.w.length+'/'+a.length+' số · '+c.total+' nháy'));
 let h=data.filter(x=>x.date<=r.date&&x.z?.length===27);
 let frequency=E('small',[7,14,30,90].map(n=>{let t=h.slice(-n),w=t.filter(x=>describe(row(x),sets(row(x))[i],i).hit>0).length;return n+' kỳ: '+(t.length?w+'/'+t.length+' ('+Math.round(100*w/t.length)+'%)':'—')}).join(' · '));
 box.append(frequency,btn('COPY',()=>copy(txt(a,i))));
}
function chooseTop(){return row(data.at(-1))}
function renderTop(){
 let r=chooseTop();topGrid.replaceChildren();topDetail.replaceChildren();references.replaceChildren();
 if(!r){mainStatus.textContent=loadStatus;return}
 mainStatus.textContent=r.date+' · '+(locks[r.date]?'Đã khóa':'Chưa khóa')+(r.z?.length===27?' · Đã có kết quả':'');
 let a=sets(r);for(let i of main){let {c,hit,st}=describe(r,a[i],i),b=btn('',()=>{topOpen=topOpen===i?-1:i;renderTop()});b.className='u243-row '+(hit?'u243-win':st==='TRƯỢT'?'u243-miss':'');b.setAttribute('aria-expanded',String(topOpen===i));b.setAttribute('aria-label',names[i]+' chi tiết');
 let title=E('span',i===0?'♛ BTL':names[i]);title.className='u243-label';let center=i===3?E('strong',c.all.length+' bộ'):chips(a[i],c.h,true);center.classList.add('u243-center');let meta=E('small',r.z?.length?(i===3?hit+'/'+c.all.length+' bộ':c.total+' nháy'):(i===3?fmt(c.all.length*unit)+' VND':'›'));meta.className='u243-meta';b.append(title,center,meta);topGrid.append(b)}
 if(topOpen>=0){detailsInto(topDetail,r,topOpen);topDetail.append(btn('Thu gọn',()=>{topOpen=-1;renderTop()}))}
 for(let [label,nums] of [['LÊ8',r.le],['VIP5',r.vip]])if(nums?.length){let line=E('div'),list=E('span',nums.join(' '));line.append(E('small',label),list,btn('Copy',()=>copy(nums.join(' '))));references.append(line)}
}
function renderLive(){
 let r=row(data.find(r=>r.date===day()));grid.replaceChildren();detail.replaceChildren();
 if(!r){status.textContent='Chưa có dàn hôm nay · '+loadStatus;footer.textContent='';return}
 status.textContent=r.date+' · '+(r.z?.length||0)+'/27 · '+(locks[r.date]?'Đã khóa':'Chưa khóa');
 let hitNums=new Set(),hits=0,won=0;
 for(let i of main){let a=sets(r)[i],{c,hit,st}=describe(r,a,i);c.w.forEach(n=>hitNums.add(n));hits+=+(hit>0);won+=c.won.length;
 let b=btn('',()=>{liveOpen=liveOpen===i?-1:i;renderLive()});b.className='u242-tile '+(hit?'u242-win':st==='TRƯỢT'?'u242-miss':'u242-wait');b.setAttribute('aria-expanded',String(liveOpen===i));b.append(E('span',names[i]));let nums=E('span');nums.className='u242-nums';
 (i===3?c.w:a).forEach(n=>{let j=a.indexOf(n),v=E('span',n+(c.h[j]?'×'+c.h[j]:''));if(c.h[j])v.className='u242-hit';nums.append(v)});if(!nums.childNodes.length)nums.textContent='—';b.append(nums,E('strong',hit+'/'+(c.k?c.all.length:a.length)+(c.k?' bộ':' · '+c.total+'N')));grid.append(b)}
 footer.textContent=hits+'/4 TRÚNG · '+(r.z||[]).filter(n=>hitNums.has(n)).length+' nháy · '+won+' bộ X2';
 if(liveOpen>=0){detailsInto(detail,r,liveOpen);detail.append(btn('Thu gọn',()=>{liveOpen=-1;renderLive()}))}
}
function paint(){renderTop();renderLive()}
function mount(){let home=document.querySelector('.royalhome');if(home&&!home.contains(panel))home.append(panel);let target=document.querySelector('#panel-loto');if(target){if(target.firstElementChild!==top)target.prepend(top);let audit=target.querySelector('.royal-lo-audit');if(audit)audit.remove()}}
function lock(){
 let r=chooseTop(),t=new Date(Date.now()+25200000).toISOString(),old=readStore();locks=old.locked||{};
 if(!r||r.date!==day()||locks[r.date]||r.z?.length||partial[r.date]?.length||(r.date===day()&&t.slice(11,16)>='18:14'))return alert('Không thể khóa kỳ này hoặc dàn đã khóa.');
 let snap={lo:r.lo,xi:r.xi,compare:r.compare,vip:r.vip,le:r.le,time:t};locks={...locks,[r.date]:snap};
 try{localStorage.setItem(STORAGE,JSON.stringify({...old,locked:locks}))}catch{locks=old.locked||{};return alert('Không lưu được bản khóa.')}
 paint();
}
function dialog(title){let d=E('dialog'),bar=E('div'),body=E('div');d.className='u241-dialog u243-dialog';bar.className='u243-actions';bar.append(E('h3',title),btn('Đóng',()=>d.close()));d.append(bar,body);d.onclose=()=>d.remove();document.body.append(d);d.showModal();return {d,body}}
function history(){let {body}=dialog('LỊCH SỬ · TỨ THỦ & XIÊN'),bar=E('div'),out=E('div'),from=E('input'),to=E('input'),sel=E('select'),stake=E('input');
 bar.className='u243-actions';from.type=to.type='date';from.value='2026-12-10';to.value=day();stake.type='number';stake.min='1';stake.step='1';stake.value=String(unit);stake.setAttribute('aria-label','VND mỗi bộ');
 names.forEach((n,i)=>{let o=E('option',n+(i>=4?' · lịch sử riêng':''));o.value=String(i);sel.append(o)});
 sel.value='3';bar.append(from,to,sel,E('small','VND/bộ'),stake);body.append(bar,out);
 function render(){unit=Math.max(1,Math.min(1e8,Math.trunc(Number(stake.value)||1000)));out.replaceChildren();let i=Number(sel.value),rr=data.filter(r=>r.z?.length===27&&r.date>=from.value&&r.date<=to.value).reverse(),sum={days:0,win:0,nhay:0,b:0,w:0};let entries=[];
 for(let raw of rr){let r=row(raw),a=sets(r)[i],{c,st,hit}=describe(r,a,i),sec=E('details');sum.days++;sum.win+=+(hit>0);sum.nhay+=c.total;sum.b+=c.all.length;sum.w+=c.won.length;
 let title=r.date+' · '+st+' '+(c.k?c.won.length+'/'+c.all.length+' bộ':c.total+' nháy')+' · '+(locks[r.date]?'Đã khóa':'Tái tính');if(c.k)title+=' · '+signed((c.won.length*rates[c.k]-c.all.length)*unit)+' VND';
 sec.append(E('summary',title),chips(a,c.h,true),E('p',c.k?moneyText(c):c.total+' nháy'),btn('COPY',()=>copy(txt(a,i))));if(c.won.length)sec.append(E('pre',c.won.map(x=>x.join('-')).join('\n')));entries.push(sec)}
 let head=E('p',sum.win+'/'+sum.days+' ngày trúng · '+sum.nhay+' nháy');out.append(head);if(i>=3){let k=i-1,cost=sum.b*unit,pay=sum.w*unit*rates[k];out.append(E('p',sum.w+'/'+sum.b+' bộ · Vốn '+fmt(cost)+' · Nhận '+fmt(pay)+' · Lãi/lỗ '+signed(pay-cost)+' VND'))}out.append(E('small','Các kỳ không có bản khóa là thống kê tái tính từ MASTER.'),...entries);renderTop();renderLive()}
 from.onchange=to.onchange=sel.onchange=stake.onchange=render;render()
}
function builder(){let {body}=dialog('CÔNG CỤ GHÉP XIÊN'),source=E('select'),input=E('textarea'),k=E('select'),out=E('div'),r=chooseTop();input.rows=2;input.placeholder='Nhập số 2 chữ số, cách bằng dấu cách';let sources=[['V7',r?.lo?.[2]],['VIP5',r?.vip],['LÊ8',r?.le],['Tự nhập',null]];for(let [name,a] of sources){let o=E('option',name);o.value=name;if(name!=='Tự nhập'&&!a?.length)o.disabled=true;source.append(o)}for(let v of [2,3,4]){let o=E('option','X'+v);o.value=String(v);k.append(o)}body.append(source,k,input,out);source.onchange=()=>{let a=sources.find(s=>s[0]===source.value)?.[1];input.value=a?.join(' ')||'';paintTool()};input.oninput=()=>{source.value='Tự nhập';paintTool()};k.onchange=paintTool;function paintTool(){out.replaceChildren();let raw=input.value.trim().split(/[\s,;|\-]+/).filter(Boolean),a=uniq(raw);if(raw.some(n=>!/^\d{2}$/.test(n))){out.append(E('p','Chỉ nhập số 00–99, mỗi số gồm 2 chữ số.'));return}if(a.length>13){out.append(E('p','Tối đa 13 số để ghép gọn trên điện thoại.'));return}let b=combo(a,Number(k.value));out.append(E('p',a.length+' số · '+b.length+' bộ · Vốn '+fmt(b.length*unit)+' VND'),E('pre',b.map(x=>x.join('-')).join('\n')),btn('COPY',()=>copy(b.map(x=>x.join('-')).join('\n'))))}source.value='V7';source.onchange()}
function compare(){let r=chooseTop();if(!r)return;let {body}=dialog('ĐỐI CHỨNG V8 / V9');r.compare?.forEach((a,i)=>{if(a)body.append(E('h4','V'+(i+8)),chips(a),btn('COPY',()=>copy(a.join(' '))))});}
actions.append(btn('Lịch sử',history),btn('Khóa dàn',lock),btn('Ghép xiên',builder),btn('V8 / V9',compare));
function update(){let local=typeof rows!=='undefined'&&Array.isArray(rows)?rows:[];let input=[...new Map([...archive,...local].map(r=>[r[0],r])).values()].filter(r=>r.length===28&&r.slice(1).every((n,i)=>typeof n==='string'&&new RegExp('^\\d{'+(i<10?5:i<20?4:i<23?3:2)+'}$').test(n))).sort((a,b)=>a[0].localeCompare(b[0])).slice(-1186);let sig=JSON.stringify(input);if(sig===signature||input.length<455)return;signature=sig;worker?.terminate();worker=new Worker('./tu-thu-engine.js?v=243');loadStatus='Đang tính từ dữ liệu MASTER';paint();worker.onmessage=e=>{if(e.data.error){loadStatus=e.data.error;paint();return}data=e.data.data;loadStatus='Đã đồng bộ MASTER';paint()};worker.onerror=()=>{loadStatus='Lỗi tính toán';paint()};worker.postMessage(input)}
const old=window.royalLiveUpdate;window.royalLiveUpdate=(d,a,s)=>{old?.(d,a,s);if(Array.isArray(a)&&a.every(Array.isArray)){let z=a.flat().filter(n=>typeof n==='string'&&/^\d{2,5}$/.test(n)).map(n=>n.slice(-2));if(z.length>=(partial[d]?.length||0))partial[d]=z;paint()}};
fetch('./xsmb.csv').then(r=>{if(!r.ok)throw Error();return r.text()}).then(t=>{archive=t.trim().split(/\r?\n/).slice(1).map(s=>s.split(','));update()}).catch(()=>{loadStatus='Chưa tải được lịch sử MASTER';paint();update()});
window.addEventListener('royal-master-change',()=>{mount();update()});window.addEventListener('storage',e=>{if(e.key===STORAGE){locks=readStore().locked||{};paint()}});setInterval(()=>{mount();update()},10000);mount();paint();
})();
