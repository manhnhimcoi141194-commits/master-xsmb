(()=>{
'use strict';
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date());
const E=(tag,text)=>{let e=document.createElement(tag);if(text!=null)e.textContent=text;return e};
const btn=(t,f)=>{let b=E('button',t);b.type='button';b.onclick=f;return b};
const combo=(a,k)=>k===0?[[]]:a.flatMap((n,i)=>combo(a.slice(i+1),k-1).map(b=>[n,...b]));
const uniq=a=>[...new Set((a||[]).filter(n=>/^\d{2}$/.test(n)))];
const fmt=n=>n.toLocaleString('vi-VN'),signed=n=>(n>0?'+':'')+fmt(n);
const rates=[0,0,17,65,188],main=[0,1,2,3,4];
// Original snapshots remain unchanged. The V7 X3 view is derived ONLY from locked V7.
// Legacy oversized combinations remain accessible but are never presented as V7 X3/X4.
const defs=[
 ['BTL',0,r=>r.lo?.[0]],['STL',0,r=>r.lo?.[1]],['TỨ THỦ V7',0,r=>r.lo?.[2]],
 ['XIÊN 2 V7',2,r=>r.lo?.[2],100000],['XIÊN 3 V7',3,r=>r.lo?.[2],25000],
 ['X3 cũ · dàn rộng',3,r=>r.xi?.[1],1000],['X4 cũ · dàn rộng',4,r=>r.xi?.[2],1000],
 ['V11 · X2 thử',2,r=>r.trial?.v11,1000],['TOP4 · X2 thử',2,r=>r.trial?.top4,1000],
 ['BTL thử',0,r=>r.trial?.btl],['STL thử',0,r=>r.trial?.stl],
 ...[0,1,2,3].map(i=>['TOP'+(i+1),0,r=>r.trial?.top4?.slice(i,i+1)]),
 ['5 số · X2 thử',2,r=>r.trial?.five,1000],['5 số · X3 thử',3,r=>r.trial?.five,1000]
];
const names=defs.map(d=>d[0]),kinds=defs.map(d=>d[1]),numbers=(r,i)=>uniq(defs[i]?.[2](r)),stakeFor=i=>defs[i]?.[3]||1000;
let data=[],partial={},signature='',worker,archive=[],locks={},topOpen=-1,liveOpen=-1,loadStatus='Đang tải dữ liệu MASTER';
const STORAGE='royal.module.1';
function readStore(){try{return JSON.parse(localStorage.getItem(STORAGE)||'{}')||{}}catch{return {}}}
locks=readStore().locked||{};
const top=E('section'),mainStatus=E('small'),topGrid=E('div'),topDetail=E('div'),references=E('div'),actions=E('div');
top.className='u243-top';top.id='royal-tu-thu-inline';topGrid.className='u243-main';topDetail.className='u243-detail';actions.className='u243-actions';references.className='u243-reference';
top.append(E('h3','♛ TỨ THỦ LÔ PRO'),mainStatus,topGrid,topDetail,references,actions);
const panel=E('section'),grid=E('div'),detail=E('div'),status=E('small'),footer=E('small');
panel.className='u241-score u243-live';detail.className='u241-detail';footer.className='u242-total';panel.append(E('h3','ROYAL LIVE SCORE'),status,grid,footer,detail);grid.className='u247-live-grid';
function row(raw){if(!raw)return null;let saved=locks[raw.date],a=raw.z||[],b=partial[raw.date]||[];return {...raw,...saved,z:a.length>=b.length?a:b}}
function isLocked(r,i){let s=locks[r.date];return !!(s&&(i>=7?s.trial:i===5||i===6?s.xi?.[i-4]:s.lo?.[Math.min(i,2)]))}
function stats(r,i){let a=numbers(r,i),k=kinds[i],f={};for(let n of r.z||[])f[n]=(f[n]||0)+1;let h=a.map(n=>f[n]||0),w=a.filter((n,j)=>h[j]);return {a,h,w,k,won:k?combo(w,k):[],all:k?combo(a,k):[],total:h.reduce((a,b)=>a+b,0)}}
function describe(r,i){let c=stats(r,i),hit=c.k?c.won.length:c.w.length;return {c,hit,st:hit?'TRÚNG':r.z?.length===27?'TRƯỢT':'ĐANG CHỜ'}}
function copy(str){if(navigator.clipboard?.writeText)navigator.clipboard.writeText(str).catch(()=>prompt('COPY',str));else prompt('COPY',str)}
function txt(r,i){let c=stats(r,i);return c.k?c.all.map(x=>x.join('-')).join('\n'):c.a.join(' ')}
function chips(a,h=[],show=false,final=false){let g=E('div');g.className='u241-chips u243-chips';a.forEach((n,j)=>{let b=E('span',n+(show&&h[j]?'×'+h[j]:''));if(h[j])b.className='u241-hit';else if(final)b.className='u247-miss-num';g.append(b)});return g}
function moneyText(c,u){let cost=c.all.length*u,pay=c.won.length*u*rates[c.k];return 'Vốn '+fmt(cost)+' · Nhận '+fmt(pay)+' · Lãi/lỗ '+signed(pay-cost)+' VND'}
function freq(r,i,periods=[7,14,30,90]){let h=data.map(row).filter(x=>x.date<=r.date&&x.z?.length===27&&numbers(x,i).length);return periods.map(n=>{let t=h.slice(-n),w=t.filter(x=>describe(x,i).hit>0).length;return n+' kỳ: '+(t.length?w+'/'+t.length+' ('+Math.round(100*w/t.length)+'%)':'—')}).join(' · ')}
function comboGrid(c){let g=E('div');g.className='u247-combos';for(let set of c.all){let won=set.every(n=>c.w.includes(n));let item=E('span',set.join('-'));if(won)item.className='u247-good';g.append(item)}return g}
function pngTable(filename,title,sub,columns,rows){
 // Local PNG export; no upload, no money or formula provenance on image.
 if(!rows.length)return alert('Không có dữ liệu để xuất ảnh.');
 if(rows.length>90)return alert('Chọn tối đa 90 kỳ mỗi ảnh để giảm dung lượng.');
 let canvas=E('canvas');canvas.width=900;canvas.height=155+rows.length*43;let ctx=canvas.getContext('2d');if(!ctx)return alert('Thiết bị chưa hỗ trợ xuất ảnh.');
 ctx.fillStyle='#0d3027';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.textBaseline='middle';ctx.font='bold 27px system-ui';ctx.fillStyle='#f3d494';ctx.fillText(title,24,32);
 ctx.font='17px system-ui';ctx.fillStyle='#d3c39b';ctx.fillText(sub,24,66);
 let xs=[24];for(let c of columns.slice(0,-1))xs.push(xs.at(-1)+c[1]);
 ctx.fillStyle='#244237';ctx.fillRect(16,88,868,38);ctx.font='bold 17px system-ui';ctx.fillStyle='#f3d494';columns.forEach((c,i)=>ctx.fillText(c[0],xs[i],107,c[1]-8));
 rows.forEach((r,j)=>{let y=129+j*43;ctx.fillStyle=j%2?'#153b30':'#10352c';ctx.fillRect(16,y,868,42);r.forEach((v,i)=>{let t=typeof v==='string'?{text:v}:v;ctx.fillStyle=t.good===true?'#86efac':t.good===false?'#ffb3ab':'#f4e2b4';ctx.font='18px system-ui';ctx.fillText(String(t.text),xs[i],y+21,columns[i][1]-8)})});
 canvas.toBlob(blob=>{if(!blob)return alert('Không tạo được ảnh.');let url=URL.createObjectURL(blob),a=E('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)},'image/png');
}
function exportPrediction(r){let v=stats(r,2),x2=stats(r,3),x3=stats(r,4),rows=[['TỨ THỦ V7',v.a.join(' ')],...x2.all.map((a,i)=>['X2 · '+(i+1),a.join('-')]),...x3.all.map((a,i)=>['X3 · '+(i+1),a.join('-')])];pngTable('ROYAL_V7_'+r.date+'.png','ROYAL · TỨ THỦ V7',r.date+' · '+(isLocked(r,2)?'Đã khóa':'Dự đoán'),[['Mục',270],['Dàn số',590]],rows)}
function historyImage(rr,i){
 let mark=(r,j)=>{let {c,hit}=describe(r,j);return {text:c.k?c.won.length+'/'+c.all.length+' bộ':c.a.map((n,k)=>n+(c.h[k]?'✓':'')).join(' '),good:hit>0}};
 let columns=i<0?[['Ngày',128],['BTL',96],['STL',130],['V7',236],['X2',110],['X3',110],['Khóa',50]]:[['Ngày',120],['Dàn',440],['Kết quả',195],['Trạng thái',105]];
 let rows=rr.map(r=>{if(i<0)return [r.date.slice(8)+'/'+r.date.slice(5,7),...main.map(j=>mark(r,j)),isLocked(r,2)?'✓':'—'];let {c}=describe(r,i);return [r.date.slice(8)+'/'+r.date.slice(5,7),c.a.map((n,k)=>n+(c.h[k]?'✓':'')).join(' '),{text:c.k?c.won.length+'/'+c.all.length+' bộ':c.total+' nháy',good:c.k?c.won.length>0:c.total>0},isLocked(r,i)?'Đã khóa':'Tái tính']});
 pngTable('ROYAL_LICH_SU_'+rr[0]?.date+'.png','ROYAL · '+(i<0?'LỊCH SỬ V7':names[i]),rr.at(-1)?.date+' → '+rr[0]?.date+' · ✓ số về / bản khóa ở cột cuối',columns,rows);
}
function detailsInto(box,r,i,{frequency=true,unit=null}={}){
 let {c,st}=describe(r,i),complete=r.z?.length===27;
 box.append(E('h4',names[i]+' · '+st),chips(c.a,c.h,true,complete));
 if(c.k){box.append(E('p',c.won.length+'/'+c.all.length+' bộ trúng · '+c.w.length+'/'+c.a.length+' số về'));
 if(unit!=null)box.append(E('p',complete?moneyText(c,unit):'Vốn mô phỏng: '+fmt(c.all.length*unit)+' VND'));
 if(c.all.length<=20)box.append(comboGrid(c));
 else box.append(E('p',c.all.length+' bộ (dàn rộng cũ)'),E('pre',(c.won.length?c.won:c.all).map(x=>x.join('-')).join('\n')));
 let a=E('div');a.className='u243-actions';a.append(btn('Copy dàn',()=>copy(txt(r,i))));if(c.won.length)a.append(btn('Copy bộ trúng',()=>copy(c.won.map(x=>x.join('-')).join('\n'))));box.append(a)}
 else box.append(E('p',c.w.length+'/'+c.a.length+' số · '+c.total+' nháy'),btn('Copy',()=>copy(txt(r,i))));
 if(frequency){box.append(E('small',freq(r,i)));if(i===2||i===3||i===4)box.append(btn('Ảnh V7',()=>exportPrediction(r)))}
}
function chooseTop(){return row(data.at(-1))}
function renderTop(){
 let r=chooseTop();topGrid.replaceChildren();topDetail.replaceChildren();references.replaceChildren();
 if(!r){mainStatus.textContent=loadStatus;return}
 mainStatus.textContent=r.date+' · '+(locks[r.date]?'Đã khóa':'Chưa khóa')+(r.z?.length===27?' · Đã có kết quả':r.z?.length?' · LIVE '+r.z.length+'/27':' · Dự đoán');
 for(let i of main){let {c,hit,st}=describe(r,i),b=btn('',()=>{topOpen=topOpen===i?-1:i;renderTop()});
 b.className='u243-row '+(hit?'u243-win':st==='TRƯỢT'?'u243-miss':'');b.setAttribute('aria-expanded',String(topOpen===i));b.setAttribute('aria-label',names[i]+' chi tiết');
 let title=E('span',i===0?'♛ BTL':i===3?'XIÊN 2':i===4?'XIÊN 3':names[i]);title.className='u243-label';
 let center=c.k?E('strong',r.z?.length?c.won.length+'/'+c.all.length+' bộ':c.all.length+' bộ'):chips(c.a,c.h,true,r.z?.length===27);center.classList.add('u243-center');
 let meta=E('small',r.z?.length?(c.k?st:c.w.length+'/'+c.a.length+' số · '+c.total+' nháy'):'›');meta.className='u243-meta';b.append(title,center,meta);topGrid.append(b)}
 if(topOpen>=0){detailsInto(topDetail,r,topOpen);topDetail.append(btn('Thu gọn',()=>{topOpen=-1;renderTop()}))}
 for(let [label,nums] of [['LÊ8',r.le],['VIP5',r.vip]])if(nums?.length){let line=E('div'),list=E('span',nums.join(' '));line.append(E('small',label),list,btn('Copy',()=>copy(nums.join(' '))));references.append(line)}
}
function renderLive(){
 let r=row(data.find(r=>r.date===day()));grid.replaceChildren();detail.replaceChildren();
 if(!r){status.textContent='Chưa có dàn hôm nay · '+loadStatus;footer.textContent='';return}
 status.textContent=r.date+' · '+(r.z?.length||0)+'/27 · '+(locks[r.date]?'Đã khóa':'Chưa khóa');
 let hitNums=new Set(),hits=0,wins=[0,0];
 for(let i of main){let {c,hit,st}=describe(r,i);c.w.forEach(n=>hitNums.add(n));hits+=+(hit>0);if(c.k)wins[c.k-2]=c.won.length;
 let b=btn('',()=>{liveOpen=liveOpen===i?-1:i;renderLive()});b.className='u242-tile '+(hit?'u242-win':st==='TRƯỢT'?'u242-miss':'u242-wait');b.setAttribute('aria-expanded',String(liveOpen===i));b.append(E('span',i===3?'XIÊN 2 V7':i===4?'XIÊN 3 V7':names[i]));
 if(!c.k){let nums=E('span');nums.className='u242-nums';c.a.forEach((n,j)=>{let v=E('span',n+(c.h[j]?'×'+c.h[j]:''));if(c.h[j])v.className='u242-hit';nums.append(v)});b.append(nums)}
 else b.append(E('small',c.w.length+'/'+c.a.length+' số về'));
 b.append(E('strong',hit+'/'+(c.k?c.all.length:c.a.length)+(c.k?' bộ':' số · '+c.total+'N')));grid.append(b)}
 footer.textContent=hits+'/5 mục trúng · '+(r.z||[]).filter(n=>hitNums.has(n)).length+' nháy riêng · X2 '+wins[0]+' · X3 '+wins[1];
 if(liveOpen>=0){detailsInto(detail,r,liveOpen);detail.append(btn('Thu gọn',()=>{liveOpen=-1;renderLive()}))}
}
function paint(){renderTop();renderLive()}
function mount(){let home=document.querySelector('.royalhome');if(home&&!home.contains(panel))home.append(panel);let target=document.querySelector('#panel-loto');if(target){if(target.firstElementChild!==top)target.prepend(top);let audit=target.querySelector('.royal-lo-audit');if(audit)audit.remove()}}
function lock(){
 let r=chooseTop(),t=new Date(Date.now()+25200000).toISOString(),old=readStore();locks=old.locked||{};
 if(!r||r.date!==day()||locks[r.date]||r.z?.length||partial[r.date]?.length||t.slice(11,16)>='18:14')return alert('Không thể khóa kỳ này hoặc dàn đã khóa.');
 let snap={lo:r.lo,xi:r.xi,compare:r.compare,vip:r.vip,le:r.le,trial:r.trial,time:t};locks={...locks,[r.date]:snap};
 try{localStorage.setItem(STORAGE,JSON.stringify({...old,locked:locks}))}catch{locks=old.locked||{};return alert('Không lưu được bản khóa.')}
 paint();
}
function dialog(title){let d=E('dialog'),bar=E('div'),body=E('div');d.className='u241-dialog u243-dialog';bar.className='u243-actions u247-dialogbar';bar.append(E('h3',title),btn('Đóng',()=>d.close()));d.append(bar,body);d.onclose=()=>d.remove();document.body.append(d);d.showModal();return {d,body}}
function history(initial='all'){
 let {body}=dialog('LỊCH SỬ · TỨ THỦ & XIÊN'),bar=E('div'),out=E('div'),from=E('input'),to=E('input'),sel=E('select'),stake=E('input'),periods=E('div'),sbox=E('div');bar.className='u247-filters';periods.className='u243-actions';sbox.className='u247-stake';
 from.type=to.type='date';from.value=day().slice(0,7)+'-01';to.value=day();stake.type='number';stake.min='1';stake.step='1';stake.setAttribute('aria-label','VND mỗi bộ');
 let all=E('option','Tổng hợp V7');all.value='all';sel.append(all);names.forEach((n,i)=>{let o=E('option',n);o.value=String(i);sel.append(o)});sel.value=String(initial);stake.value=String(stakeFor(Number(initial)));
 for(let n of [7,14,30,90])periods.append(btn(n+' kỳ',()=>{let a=data.map(row).filter(r=>r.z?.length===27);if(a.length){from.value=a.slice(-n)[0].date;to.value=a.at(-1).date;render()}}));
 periods.append(btn('Tháng này',()=>{from.value=day().slice(0,7)+'-01';to.value=day();render()}));
 sbox.append(E('small','VND/bộ (mô phỏng)'),stake);bar.append(from,to,sel,sbox);body.append(bar,periods,out);
 let tally=(rr,i)=>rr.reduce((a,r)=>{let {c,hit}=describe(r,i);a.days++;a.win+=+(hit>0);a.nhay+=c.total;a.b+=c.all.length;a.w+=c.won.length;return a},{days:0,win:0,nhay:0,b:0,w:0});
 const cell=(r,i)=>{let {c,hit}=describe(r,i),el=E('div');el.className='u247-hcell';if(c.k){el.append(E('span',c.won.length+'/'+c.all.length+' bộ'));el.classList.add(hit?'u247-good':'u247-bad')}else{el.append(chips(c.a,c.h,false,true));el.append(E('small',c.total+'N'))}return el};
 function render(){
  let u=Math.max(1,Math.min(1e8,Math.trunc(Number(stake.value)||1000))),i=sel.value==='all'?-1:Number(sel.value);sbox.style.display=i>=0&&kinds[i]?'flex':'none';out.replaceChildren();
  let rr=data.map(row).filter(r=>r.z?.length===27&&r.date>=from.value&&r.date<=to.value&&(i<0||numbers(r,i).length)).reverse();
  if(!rr.length){out.append(E('p','Không có kỳ đã hoàn tất trong khoảng này.'));return}
  out.append(btn('Xuất ảnh lịch sử',()=>historyImage(rr,i)));
  if(i<0){let statsBox=E('div');statsBox.className='u247-summary';for(let j of main){let s=tally(rr,j);let el=E('div');el.append(E('small',j===3?'X2 V7':j===4?'X3 V7':names[j]),E('strong',s.win+'/'+s.days),E('small',kinds[j]?s.w+' bộ':s.nhay+'N'));statsBox.append(el)}out.append(statsBox);
   let hdr=E('div');hdr.className='u247-hhead u247-hgrid';for(let n of ['Ngày','BTL','STL','V7','X2 / X3'])hdr.append(E('span',n));out.append(hdr);
   for(let r of rr){let sec=E('details'),summary=E('summary'),date=E('div'),xi=E('div');sec.className='u247-hrow';summary.className='u247-hgrid';date.append(E('strong',r.date.slice(8)+'/'+r.date.slice(5,7)),E('small',isLocked(r,2)?'Đã khóa':'Tái tính'));xi.append(cell(r,3),cell(r,4));summary.append(date,cell(r,0),cell(r,1),cell(r,2),xi);sec.append(summary);
    // Render expensive expanded rows only when requested.
    let expand=E('div');sec.append(expand);sec.ontoggle=()=>{if(sec.open&&!expand.childNodes.length){for(let j of main){let wrap=E('div');wrap.className='u247-expanded';detailsInto(wrap,r,j,{frequency:false});expand.append(wrap)}}};out.append(sec)}
  }else{let s=tally(rr,i);out.append(E('p',s.win+'/'+s.days+' ngày trúng · '+s.nhay+' nháy'));
   if(kinds[i]){let cost=s.b*u,pay=s.w*u*rates[kinds[i]];out.append(E('p',s.w+'/'+s.b+' bộ · Vốn '+fmt(cost)+' · Nhận '+fmt(pay)+' · Lãi/lỗ '+signed(pay-cost)+' VND'))}
   for(let r of rr){let {c,hit,st}=describe(r,i),sec=E('details'),sum=E('summary'),date=E('span',r.date.slice(8)+'/'+r.date.slice(5,7)),meta=E('span',st+' · '+(c.k?c.won.length+'/'+c.all.length+' bộ':c.total+' nháy')),line=E('div');sec.className='u247-hrow';sum.className='u247-singlehead';meta.className=hit?'u247-good':'u247-bad';line.append(chips(c.a,c.h,true,true),E('small',isLocked(r,i)?'Đã khóa':'Tái tính'));sum.append(date,line,meta);sec.append(sum);let detail=E('div');sec.append(detail);sec.ontoggle=()=>{if(sec.open&&!detail.childNodes.length)detailsInto(detail,r,i,{frequency:false,unit:kinds[i]?u:null})};out.append(sec)}
  }
  out.append(E('small','Tái tính: dàn dựng từ dữ liệu MASTER trước kỳ quay, không phải dự đoán đã khóa. Tiền chỉ là mô phỏng, không phải vé đã cược.'));
 }
 from.onchange=to.onchange=stake.onchange=render;sel.onchange=()=>{stake.value=String(stakeFor(Number(sel.value)));render()};render();
}
function builder(){
 let {body}=dialog('CÔNG CỤ GHÉP XIÊN'),source=E('select'),input=E('textarea'),k=E('select'),out=E('div'),r=chooseTop();input.rows=2;input.placeholder='Nhập số 2 chữ số, cách bằng dấu cách';
 let sources=[['V7',r?.lo?.[2]],['TOP4 thử',r?.trial?.top4],['5 số thử',r?.trial?.five],['VIP5',r?.vip],['LÊ8',r?.le],['Tự nhập',null]];
 for(let [name,a] of sources){let o=E('option',name);o.value=name;if(name!=='Tự nhập'&&!a?.length)o.disabled=true;source.append(o)}
 for(let v of [2,3,4]){let o=E('option','X'+v);o.value=String(v);k.append(o)}
 body.append(source,k,input,out);source.onchange=()=>{input.value=sources.find(s=>s[0]===source.value)?.[1]?.join(' ')||'';paintTool()};input.oninput=()=>{source.value='Tự nhập';paintTool()};k.onchange=paintTool;
 function paintTool(){out.replaceChildren();let raw=input.value.trim().split(/[\s,;|\-]+/).filter(Boolean),a=uniq(raw);if(raw.some(n=>!/^\d{2}$/.test(n))){out.append(E('p','Chỉ nhập số 00–99, mỗi số gồm 2 chữ số.'));return}if(a.length>13){out.append(E('p','Tối đa 13 số để ghép gọn trên điện thoại.'));return}let b=combo(a,Number(k.value));out.append(E('p',a.length+' số · '+b.length+' bộ'),E('pre',b.map(x=>x.join('-')).join('\n')),btn('COPY',()=>copy(b.map(x=>x.join('-')).join('\n'))))}
 source.value='V7';source.onchange();
}
function compare(){
 let r=chooseTop();if(!r)return;let {d,body}=dialog('THỬ NGHIỆM / ĐỐI CHỨNG');body.append(E('small',r.date+' · '+(isLocked(r,7)?'Đã khóa':'Tái tính')+' · Không thay V7 hoặc BTL/STL gốc.'));
 let list=E('div');list.className='u247-trials';body.append(list);
 for(let i of [9,10,7,8,11,12,13,14,15]){let c=stats(r,i);if(!c.a.length)continue;let sec=E('div');sec.append(E('h4',names[i]),chips(c.a,c.h,true,r.z?.length===27),E('small',freq(r,i,[30,90])),btn('Copy',()=>copy(c.a.join(' '))),btn('Lịch sử',()=>{d.close();history(i)}));list.append(sec)}
 let legacy=E('details');legacy.append(E('summary','Đối chứng V8 / V9'));r.compare?.forEach((a,i)=>{if(a)legacy.append(E('h4','V'+(i+8)),chips(a),btn('Copy',()=>copy(a.join(' '))))});body.append(legacy);
}
actions.append(btn('Lịch sử',()=>history()),btn('Khóa dàn',lock),btn('Ghép xiên',builder),btn('Thử nghiệm',compare));
function update(){
 let local=typeof rows!=='undefined'&&Array.isArray(rows)?rows:[];let input=[...new Map([...archive,...local].map(r=>[r[0],r])).values()].filter(r=>r.length===28&&r.slice(1).every((n,i)=>typeof n==='string'&&new RegExp('^\\d{'+(i<10?5:i<20?4:i<23?3:2)+'}$').test(n))).sort((a,b)=>a[0].localeCompare(b[0])).slice(-1186);
 let sig=JSON.stringify(input);if(sig===signature||input.length<455)return;signature=sig;worker?.terminate();worker=new Worker('./tu-thu-engine.js?v=247');loadStatus='Đang tính từ dữ liệu MASTER';paint();
 worker.onmessage=e=>{if(e.data.error){loadStatus=e.data.error;paint();return}data=e.data.data;loadStatus='Đã đồng bộ MASTER';paint()};worker.onerror=()=>{loadStatus='Lỗi tính toán';paint()};worker.postMessage(input);
}
const old=window.royalLiveUpdate;window.royalLiveUpdate=(d,a,s)=>{old?.(d,a,s);if(Array.isArray(a)&&a.every(Array.isArray)){let z=a.flat().filter(n=>typeof n==='string'&&/^\d{2,5}$/.test(n)).map(n=>n.slice(-2));if(z.length<=27&&z.length>=(partial[d]?.length||0)){partial[d]=z;paint()}}};
fetch('./xsmb.csv').then(r=>{if(!r.ok)throw Error();return r.text()}).then(t=>{archive=t.trim().split(/\r?\n/).slice(1).map(s=>s.split(','));update()}).catch(()=>{loadStatus='Chưa tải được lịch sử MASTER';paint();update()});
window.addEventListener('royal-master-change',()=>{mount();update()});window.addEventListener('storage',e=>{if(e.key===STORAGE){locks=readStore().locked||{};paint()}});setInterval(()=>{mount();update()},10000);mount();paint();
})();
