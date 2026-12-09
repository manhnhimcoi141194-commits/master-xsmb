(()=>{
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date());
const read=(k)=>{try{return JSON.parse(localStorage.getItem(k)||'{}')}catch{return {}}};
const E=(t,s,c)=>{let e=document.createElement(t);if(s!==undefined)e.textContent=s;if(c)e.className=c;return e};
const counts=[1,1,2,6,4,6,3,4],labels=['ĐB','G1','G2','G3','G4','G5','G6','G7'];
const state={}, opened=new Set();
let partial={},panel=E('details',undefined,'live37'),body=E('div'),date=E('input'),summary=E('summary','♛ ROYAL LIVE');
date.type='date';date.value=day();panel.append(summary,date,body);date.onchange=paint;
const drawWindow=d=>Date.now()>=Date.parse(d+'T18:15:00+07:00')&&Date.now()<Date.parse(d+'T19:00:00+07:00');
function groups(r){let i=1;return counts.map(n=>{let a=r.slice(i,i+n);i+=n;return a})}
function paint(){let d=date.value,r=rows.find(r=>r[0]===d),sample=partial[d],a=r?groups(r):sample?.a||counts.map(n=>Array(n).fill(null)),flat=a.flat().filter(n=>typeof n==='string'&&/^\d{2,5}$/.test(n)),tails=flat.map(n=>n.slice(-2)),le=read('royalLE.lock.v1')[d],p=le?.p||[],hits=n=>tails.filter(t=>t===n).length;summary.textContent='♛ ROYAL LIVE · '+flat.length+'/27'+(!r&&sample?' · '+sample.source:'');
if(!panel.open)return;
body.replaceChildren();
const time=sample?new Date(sample.at).toLocaleTimeString('vi-VN',{timeZone:'Asia/Tokyo',hour12:false})+' giờ Nhật':'';
let header=E('small',r?'Dữ liệu APP':(sample?'LIVE tạm thời · '+sample.source+' · '+time:'LIVE tạm thời')+(state[d]?' | '+state[d]:''));
body.append(header);let pair=E('div',undefined,'live37pair'),left=E('div',undefined,'live37main'),right=E('div',undefined,'live37heads');a.forEach((ns,i)=>{let row=E('div',undefined,'live37row'),g=E('div',undefined,'live37nums');g.style.gridTemplateColumns=`repeat(${ns.length===6?3:ns.length},1fr)`;row.append(E('small',labels[i]),g);ns.forEach(n=>g.append(E('b',n||'—',p.includes(n?.slice(-2))?'live37hit':i===0?'live37gold':'')));left.append(row)});for(let i=0;i<10;i++){let row=E('div',undefined,'live37head'),ns=E('div');row.append(E('small',i+':'),ns);let list=[...new Set(tails.filter(n=>n[0]===String(i)))].sort();if(!list.length)ns.append(E('span','—'));for(let n of list){let b=E('b',n,p.includes(n)?'live37hit':n===a[0][0]?.slice(-2)?'live37gold':'');if(hits(n)>1)b.append(E('sup',hits(n)));ns.append(b)}right.append(row)}pair.append(left,right);body.append(pair);let line=E('div',undefined,'live37bar');line.append(E('b','2D LÊ'),E('small',p.length?`${p.filter(n=>hits(n)).length}/8 · ${[...new Set(p)].reduce((s,n)=>s+hits(n),0)} nháy`:'Chưa khóa'));body.append(line);if(p.length){let tiles=E('div',undefined,'live37tiles');p.forEach(n=>{let b=E('b',n,hits(n)?'live37hit':flat.length===27?'live37miss':'');if(hits(n))b.append(E('sup',hits(n)));tiles.append(b)});body.append(tiles)}let xi=window.royalXienResult?.(d,tails),xb=E('div',undefined,'live37bar');for(let k of [2,3,4]){let v=xi?.find(x=>x.k===k);xb.append(E('small',`X${k}: ${v?v.wins+'/'+v.total:'—'}`))}xb.append(E('b',xi?xi.reduce((sum,v)=>sum+v.prize,0).toLocaleString('vi-VN')+'đ':'—','live37gold'));body.append(xb);let controls=E('div',undefined,'live37bar'),refresh=E('button','Kiểm tra LIVE'),bell=E('button','🔔 Thông báo');refresh.onclick=()=>window.royalLivePoll?.();bell.onclick=()=>window.royalReplayNotice?.(d);let source=E('a','Mở LIVE Minh Ngọc');source.href='https://www.minhngoc.net.vn/xo-so-truc-tiep/mien-bac.html';source.target='_blank';source.rel='noopener noreferrer';controls.append(refresh,bell,source);body.append(controls)}
panel.ontoggle=paint;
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
  if(home&&!home.contains(panel))home.append(panel);
  if(home&&!home.hidden&&date.value===today&&drawWindow(today)&&!rows.some(r=>r[0]===today)&&!opened.has(today)){
    opened.add(today);panel.open=true;
  }
  paint();
}
document.addEventListener('click',()=>setTimeout(mount,100));
setInterval(mount,3000);mount();
})();
