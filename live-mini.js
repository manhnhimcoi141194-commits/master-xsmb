(()=>{
const dayFormatter=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'});const day=()=>dayFormatter.format(new Date());
const read=(k)=>{try{return JSON.parse(localStorage.getItem(k)||'{}')}catch{return {}}};
const E=(t,s,c)=>{let e=document.createElement(t);if(s!==undefined)e.textContent=s;if(c)e.className=c;return e};
const counts=[1,1,2,6,4,6,3,4],labels=['ĐB','G1','G2','G3','G4','G5','G6','G7'];
const state={}, opened=new Set();
let totalOpen=false,legacyOpen=false,lastPaint=null,liveDay='';const ledgerKeys=["royalLedger","royalLoRecordsR11","royalXien.lock.v1","royalLE.lock.v1","royalLE.vip.v1"];let partial={},panel=E('details',undefined,'live37'),body=E('div'),date=E('input'),summary=E('summary','♛ ROYAL LIVE');
date.type='date';date.value=day();panel.append(summary,date,body);date.onchange=paint;
const drawWindow=d=>Date.now()>=Date.parse(d+'T18:15:00+07:00')&&Date.now()<Date.parse(d+'T23:59:59+07:00');
function groups(r){let i=1;return counts.map(n=>{let a=r.slice(i,i+n);i+=n;return a})}
function vipLive(d,tails,complete){
 const v=read('royalLE.vip.v1')[d],p=v?.p||window.royalXienVipData?.[d];
 const section=E('section',undefined,'live-vip-section');section.style.cssText='padding:8px;margin:8px 0;border:1px solid #665336;border-radius:10px';
 const h=E('div',undefined,'live37bar'),seen=new Set(tails),valid=n=>/^\d{2}$/.test(n||''),a=[...new Set((p||[]).filter(valid))],n=a.filter(v=>seen.has(v)).length;
 h.append(E('b','Xiên VIP · 5 ô'),E('small',!p?'Chưa có nguồn':(v?'Đã khóa':'Chưa khóa')+' · '+(tails.length?n+'/'+a.length+' lượt về':'Chưa có kết quả')));section.append(h);
 const grid=E('div');grid.style.cssText='display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px';
 (p||Array(5).fill('—')).forEach((v,i)=>{let card=E('div',undefined,'le-tile');card.style.cssText='text-align:center;border:1px solid #a88135;border-radius:8px;padding:4px 0';let label=E('small','Xiên VIP '+(i+1));label.style.cssText='display:block;font-size:clamp(8px,2.4vw,12px)';card.append(label,E('b',v+(tails.filter(t=>t===v).length>1?'×'+tails.filter(t=>t===v).length:''),seen.has(v)?'live37hit':complete&&valid(v)?'live37miss':''));grid.append(card)});section.append(grid);
 if(a.length>=2){const c=(n,k)=>k===2?n*(n-1)/2:n*(n-1)*(n-2)/6;let bar=E('div',undefined,'live37bar');bar.append(E('small','X2: '+(tails.length?c(n,2):'—')+'/'+c(a.length,2)),E('small','X3: '+(tails.length?c(n,3):'—')+'/'+c(a.length,3)),E('small',complete?'Không tính nháy':'Tạm tính · không tính nháy'));section.append(bar)}
 return section;
}
function paint(){let d=date.value,r=rows.find(r=>r[0]===d),sample=partial[d],a=r?groups(r):sample?.a||counts.map(n=>Array(n).fill(null)),flat=a.flat().filter(n=>typeof n==='string'&&/^\d{2,5}$/.test(n)),tails=flat.map(n=>n.slice(-2)),le=read('royalLE.lock.v1')[d],p=le?.p||[],loto=window.royalLiveLotoPicks?.(d)??null,active=loto||[],hits=n=>tails.filter(t=>t===n).length;let heading='♛ ROYAL LIVE · '+flat.length+'/27'+(!r&&sample?' · '+sample.source:'');if(summary.textContent!==heading)summary.textContent=heading;
if(!panel.open||document.hidden||panel.closest('[hidden]')||!panel.isConnected)return;
const sig=JSON.stringify([d,r,sample,loto,state[d],window.royalXienVipData?.[d],...ledgerKeys.map(k=>localStorage.getItem(k))]);if(sig===lastPaint)return;lastPaint=sig;
body.replaceChildren();
const time=sample?new Date(sample.at).toLocaleTimeString('vi-VN',{timeZone:'Asia/Tokyo',hour12:false})+' giờ Nhật':'';
let header=E('small',r?'Đã lưu 27/27 · '+(window.royalResultEvidence?.(r)||'Dữ liệu APP'):(sample?'LIVE tạm tính · '+sample.source+' · '+time:'Chưa có kết quả')+(state[d]?' | '+state[d]:''));let syncBar=E('div',undefined,'live37bar'),refresh=E('button','Đồng bộ');refresh.onclick=()=>window.royalLivePoll?.(d);syncBar.append(header,refresh);
body.append(syncBar);let pair=E('div',undefined,'live37pair'),left=E('div',undefined,'live37main'),right=E('div',undefined,'live37heads');a.forEach((ns,i)=>{let row=E('div',undefined,'live37row'),g=E('div',undefined,'live37nums');g.style.gridTemplateColumns=`repeat(${ns.length===6?3:ns.length},1fr)`;row.append(E('small',labels[i]),g);ns.forEach(n=>g.append(E('b',n||'—',active.includes(n?.slice(-2))?'live37hit':i===0?'live37gold':'')));left.append(row)});for(let i=0;i<10;i++){let row=E('div',undefined,'live37head'),ns=E('div');row.append(E('small',i+':'),ns);let list=[...new Set(tails.filter(n=>n[0]===String(i)))].sort();if(!list.length)ns.append(E('span','—'));for(let n of list){let b=E('b',n,active.includes(n)?'live37hit':n===a[0][0]?.slice(-2)?'live37gold':'');if(hits(n)>1)b.append(E('sup',hits(n)));ns.append(b)}right.append(row)}pair.append(left,right);body.append(pair);let sourceNote=E('small',loto?.length?'Màu xanh · BTL / STL / Tứ thủ lô':'Chờ nguồn BTL / STL / Tứ thủ lô','live37-loto-source');body.append(sourceNote);let legacy=E('details');legacy.open=legacyOpen;legacy.ontoggle=()=>{legacyOpen=legacy.open};legacy.append(E('summary','Đối chứng cũ · LÊ8 / VIP5'));let line=E('div',undefined,'live37bar');line.append(E('b','2D LÊ · 8 số gốc'),E('small',p.length?(flat.length?`${p.filter(n=>hits(n)).length}/8 · ${[...new Set(p)].reduce((s,n)=>s+hits(n),0)} nháy`:'Chờ kết quả'):'Chưa khóa'));legacy.append(line);if(p.length){let tiles=E('div',undefined,'live37tiles');p.forEach(n=>{let b=E('b',n,hits(n)?'live37hit':r&&flat.length===27?'live37miss':'');if(hits(n))b.append(E('sup',hits(n)));tiles.append(b)});legacy.append(tiles)}let xi=window.royalXienResult?.(d,tails),xb=E('div',undefined,'live37bar');for(let k of [2,3,4]){let v=(xi||[]).filter(x=>x.k===k&&x.source!=='le-vip'),w=v.reduce((a,x)=>a+x.wins,0),t=v.reduce((a,x)=>a+x.total,0);xb.append(E('small',`X${k}: ${t&&flat.length?w+'/'+t:'—'}`,w?'live37hit':t&&r&&flat.length===27?'live37miss':''))}legacy.append(xb,vipLive(d,tails,!!r&&flat.length===27));body.append(legacy);
const db=a[0][0],ledger=read('royalLedger'),parts=[];for(let k of [2,3,4]){let n=db?.slice(-k),tickets=(Array.isArray(ledger)?ledger:[]).filter(x=>x.date===d&&(x.digits||2)===k),wins=tickets.filter(x=>n&&x.nums.includes(n));parts.push(['ĐB '+k+'D',n||'—',wins.reduce((s,x)=>s+x.stake*({2:100,3:972,4:9000}[k]),0),tickets.length]);}
let dbbar=E('div',undefined,'live37bar');for(let x of parts)dbbar.append(E('small',x[0]+': '+x[1],x[2]>0?'live37hit':r&&flat.length===27&&x[3]?'live37miss':''));body.append(dbbar);
for(let k of [2,3,4])parts.push(['Xiên LÊ X'+k,'', (xi||[]).filter(x=>x.k===k&&x.source!=='le-vip').reduce((s,x)=>s+x.prize,0)]);
for(let k of [2,3]){let explicit=(xi||[]).filter(x=>x.k===k&&x.source==='le-vip');parts.push(['VIP X'+k,'',explicit.length?explicit.reduce((s,x)=>s+x.prize,0):0]);}parts.unshift(['2D LÊ','',null]);let det=E('details');det.className='live-total-compact';det.open=totalOpen;det.ontoggle=()=>{totalOpen=det.open};let sync=document.createElement('div');let total=r&&window.royalCapitalSync?window.royalCapitalSync(sync,d):null;det.append(E('summary',total===null?'TỔNG HỢP · Chờ đối chiếu':'TỔNG HỢP · WIN '+total.toLocaleString('en-US')+' VND'),sync);if(total===null)sync.append(E('small','Chưa lưu đủ 27 giải. Không chấm tiền.'));body.append(det);let controls=E('div',undefined,'live37bar'),bell=E('button','🔔 Thông báo');bell.onclick=()=>window.royalReplayNotice?.(d);let source=E('a','Mở LIVE Minh Ngọc');source.href='https://www.minhngoc.net.vn/xo-so-truc-tiep/mien-bac.html';source.target='_blank';source.rel='noopener noreferrer';controls.append(bell,source);body.append(controls)}
panel.ontoggle=paint;window.addEventListener('royal-le-ready',paint);window.addEventListener('royal-hopwide-ready',paint);window.addEventListener('royal-stl-live',paint);window.addEventListener('royal-master-change',paint);
window.royalLiveUpdate=(d,a,source='XosoVNM')=>{
  if(!Array.isArray(a)||a.length!==8||!a.every(Array.isArray))return;
  const old=partial[d], count=v=>v.flat().filter(Boolean).length;
  if(old?.source===source)a=a.map((g,i)=>g.map((n,j)=>n??old.a[i]?.[j]??null));
  if(!old||count(a)>=count(old.a)) partial[d]={a,source,at:Date.now()};
  paint();
};
window.royalLiveState=(d,s)=>{state[d]=s;paint()};
function mount(){
  let home=document.querySelector('.royalhome'),today=day();
  if(document.hidden||!home||home.hidden)return;
  if(!home.contains(panel))home.append(panel);
  if(liveDay!==today){if(date.value===liveDay||!liveDay)date.value=today;liveDay=today;panel.open=false}
  if(drawWindow(today)&&!opened.has(today)){
    opened.add(today);date.value=today;panel.open=true;
  }
  paint();
}
document.addEventListener('click',e=>{if(e.target.closest('.royalnav'))setTimeout(mount,0)});
document.addEventListener('visibilitychange',mount);window.addEventListener('storage',mount);
setInterval(mount,3000);mount();
})();
