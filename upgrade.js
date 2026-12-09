/* Independent, immutable pre-draw snapshots and API adapter. */
(()=>{
const $=id=>document.getElementById(id), E=(t,s)=>{let e=document.createElement(t);if(s!==undefined)e.textContent=s;return e}, B=(s,f)=>{let e=E('button',s);e.onclick=f;return e}, unique=a=>[...new Set(a)].sort(), key='royalCEHistory6913', nowDay=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()), cutoff=d=>Date.parse(d+'T18:15:00+07:00');
const read=()=>{try{return JSON.parse(localStorage.getItem(key)||'{}')}catch{return {}}}, write=x=>localStorage.setItem(key,JSON.stringify(x));
const keys=['3D C','3D E','3D HỢP C+E','4D C','4D E','4D HỢP C+E'];
const extraKeys=royal4Modes.slice(1);
function current(){let r=rows[+$('day').value],sets=Object.fromEntries([...keys,...extraKeys].map(k=>[k,[...(report.find(x=>x.name===k)?.a||[])]]));return {date:next(r[0]),source:$('src').value,savedAt:new Date().toISOString(),sets,tails:unique(sets[keys[2]].concat(sets[keys[5]]).map(n=>n.slice(-2))),prefixes:window.royalCEPrefixes?.(r)||{},config:window.royalCEConfig?.()||{},top:topRank(r),otherSets:Object.fromEntries(report.filter(x=>/^(PA1|2D-A)/.test(x.name)).map(x=>[x.name,[...x.a]]))}}
function lock(automatic=false){let x=current(),h=read(),t=Date.now(),day=nowDay();let fail=m=>{if(!automatic)alert(m);return false};if(h[x.date])return fail('Kỳ này đã khóa; không ghi đè.');if(t>=cutoff(x.date)||rows.some(r=>r[0]===x.date))return fail('Đã qua hạn khóa 18:15 VN.');if(!automatic&&!window.royalLockWindow.allowed(x.date,t))return fail('Ngoài khung chốt 21:00–20:14 JP');if(automatic&&(x.date!==day||t<Date.parse(day+'T18:14:00+07:00')))return false;if(!x.tails.length)return fail('Dàn rỗng');write({...h,[x.date]:x});refresh();return true}
function autoLock(){if(document.hidden)return;let day=nowDay(),t=Date.now();if(t<Date.parse(day+'T18:14:00+07:00')||t>=cutoff(day)||read()[day])return;let r=rows[+$('day').value];if(!r||next(r[0])!==day)return;lock(true)}
function legacy(){let h=read(),changed=false;for(let x of records){if(h[x.target]||!(Date.parse(x.savedAt)<cutoff(x.target))||!keys.every(k=>Array.isArray(x.sets?.[k])))continue;let sets=Object.fromEntries(keys.map(k=>[k,x.sets[k]]));h[x.target]={date:x.target,savedAt:x.savedAt,source:'Bản khóa cũ',sets,tails:unique(sets[keys[2]].concat(sets[keys[5]]).map(n=>n.slice(-2)))};changed=true}if(changed)write(h)}
function prefixes(x,k){return x.prefixes?.[k]||unique((x.sets[k]||[]).map(n=>n.slice(0,-2)))}
function result(x,r,k){let p=prefixes(x,k),n=r?.[1].slice(k[0]==='3'?-3:-4),head=n?.slice(0,-2);return {p,n,head,win:n?p.includes(head):null,full:n?x.sets[k].includes(n):null,tail:n?x.tails.includes(n.slice(-2)):null}}
const status=v=>v===null?'—':v?'WIN':'MISS', cls=v=>v===null?'':v?'win':'miss';
let host=E('section');host.id='ce-history-new';let open=new Set(),limit=35;function detail(label,id){let d=E('details');d.append(E('summary',label));d.open=open.has(id);d.ontoggle=()=>{if(d.isConnected)d.open?open.add(id):open.delete(id)};return d}
function historyRows(){let h=read();return Object.values(h).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,limit||Infinity)}
function stats(a){let w=a.filter(v=>v===true).length,m=a.filter(v=>v===false).length,run=0,miss=0,mw=0,mm=0;for(let v of [...a].reverse()){run=v===true?run+1:0;miss=v===false?miss+1:0;mw=Math.max(mw,run);mm=Math.max(mm,miss)}return `${w} WIN / ${m} MISS · ${w+m?(100*w/(w+m)).toFixed(1)+'%':'—'} · MAX ${mw}/${mm}`}
function refresh(){legacy();let ce=$('panel-ce');if(!ce)return;ce.append(host);host.replaceChildren();let h=read(),x=current();host.append(E('small',h[x.date]?'Đã khóa '+x.date:'Chưa khóa '+x.date),B('Khóa dàn kỳ '+x.date,()=>lock(false)),B('Tạo dàn / Kiểm tra',()=>render()),E('small','AUTO LOCK 18:14 VN / 20:14 JP · Dàn thử không ghi đè lịch sử'));let sel=E('select');for(let n of [7,15,30,35,0]){let o=E('option',n?n+' kỳ':'Tất cả');o.value=n;sel.append(o)}sel.value=limit;sel.onchange=()=>{limit=+sel.value;refresh()};host.append(sel);let a=historyRows();for(let k of [keys[2],keys[5],...extraKeys]){let subset=a.filter(x=>Array.isArray(x.sets[k]));let d=detail(extraKeys.includes(k)?k:k[0]==='3'?'Lịch sử càng 3D':'Lịch sử đầu 4D',k);d.append(E('p',stats(subset.map(x=>result(x,rows.find(r=>r[0]===x.date),k).win))));for(let x of subset){let z=result(x,rows.find(r=>r[0]===x.date),k),q=detail(`${x.date} · ${z.head||'—'} · ${z.p.length}s · ${status(z.win)}`,k+x.date);q.firstChild.className=cls(z.win);let g=E('div');g.className='prefixgrid';g.style.gridTemplateColumns='repeat(8,1fr)';for(let n of z.p){let s=E('span',n);if(n===z.head)s.className='win';g.append(s)}q.append(g,E('small','Nguồn '+x.source+' · '+x.savedAt));d.append(q)}host.append(d)}let d=detail('Phân tích WIN/MISS','analysis');for(let x of a){let r=rows.find(r=>r[0]===x.date),q=detail(x.date+' · '+(r?.[1]||'Chờ'),x.date);for(let k of [...keys,...extraKeys].filter(k=>Array.isArray(x.sets[k]))){let z=result(x,r,k),p=E('p',k+' · '+z.p.join(' ')+' | '+status(z.win)+' | 2D '+status(z.tail)+' | Full '+status(z.full));p.className=cls(z.full);q.append(p)}q.append(E('small','2D: '+x.tails.join(' ')));d.append(q)}host.append(d);let exp=detail('Xuất ảnh PNG','png');for(let k of [keys[2],keys[5],...extraKeys])exp.append(B('PNG '+k,()=>window.previewRoyalPNG('LỊCH SỬ '+k[0]+'D',[{label:k[0]==='3'?'CÀNG 3D':'ĐẦU 4D',data:a.filter(x=>Array.isArray(x.sets[k])).map(x=>{let z=result(x,rows.find(r=>r[0]===x.date),k);return {date:x.date,db:z.head||'—',count:z.p.length,status:status(z.win)}})}],'individual')));exp.append(B('PNG gộp',()=>window.previewRoyalPNG('LỊCH SỬ 3D–4D',a.map(x=>{let r=rows.find(r=>r[0]===x.date),z=result(x,r,keys[2]),q=result(x,r,keys[5]);return {date:x.date,values:[r?.[1].slice(-2)||'—',z.head||'—',q.head||'—'],st:[z.tail,z.win,q.win]}}),true)));host.append(exp)}
let backup=E('details');backup.append(E('summary','Sao lưu lịch sử 3D–4D'),B('Xuất JSON',()=>{let u=URL.createObjectURL(new Blob([JSON.stringify(read())],{type:'application/json'}));download(u,'royal-ce-history.json');setTimeout(()=>URL.revokeObjectURL(u),60000)}));let restore=E('input');restore.type='file';restore.accept='.json';restore.onchange=async()=>{try{let a=JSON.parse(await restore.files[0].text()),h=read();for(let [d,x] of Object.entries(a)){if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||x.date!==d||!(Date.parse(x.savedAt)<cutoff(d))||!keys.every(k=>Array.isArray(x.sets?.[k])&&x.sets[k].every(n=>typeof n==='string'&&new RegExp('^\\d{'+k[0]+'}$').test(n)))||!Array.isArray(x.tails))throw Error('Bản sao không hợp lệ');if(!h[d])h[d]=x}write(h);refresh()}catch(e){alert(e.message)}};backup.append(restore);$('panel-settings').append(backup);
const normalizeLiveDate=value=>{let s=String(value??'').trim(),m;if((m=s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:$|[T ])/)))return `${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;if((m=s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/)))return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;return null};
const parseAPI=(v,day)=>{let candidates=[v?.data,v].flatMap(o=>Array.isArray(o)?o:[o]).filter(Boolean);let o=candidates.find(o=>normalizeLiveDate(o.date??o.drawDate??o.draw_date??o.resultDate??o.result_date??o.ngay)===day);if(!o)throw Error('Sai ngày API (nhận '+candidates.map(o=>String(o.date??'thiếu ngày')).join(', ')+'; cần '+day+')');let p=o.data??o.results??o,db=p?.db?.[0];let groups=['db','g1','g2','g3','g4','g5','g6','g7'],counts=[1,1,2,6,4,6,3,4],width=[5,5,5,5,4,4,3,2];let complete=groups.every((k,i)=>Array.isArray(p?.[k])&&p[k].length===counts[i]&&p[k].every(n=>typeof n==='string'&&new RegExp('^\\d{'+width[i]+'}$').test(n)));return {partial:groups.map((k,i)=>Array.from({length:counts[i]},(_,j)=>{let n=p?.[k]?.[j];return typeof n==='string'&&new RegExp('^\\d{'+width[i]+'}$').test(n)?n:null})),db:/^\d{5}$/.test(db||'')?db:null,row:complete?[day,...groups.flatMap(k=>p[k])]:null}};window.royalParseAPI=parseAPI;
let live=E('section'),msg=E('p','Chưa kiểm tra API'),busy=false;live.append(E('h3','AUTO LIVE · XosoVNM'),msg);let auto=E('input');auto.type='checkbox';auto.checked=localStorage.getItem('royalLiveAuto')!=='0';auto.onchange=()=>localStorage.setItem('royalLiveAuto',auto.checked?'1':'0');let label=E('label',' Tự kiểm tra khi APP mở');label.prepend(auto);live.append(label,B('Kiểm tra LIVE',()=>poll(true)));$('panel-settings').append(live);let homeStatus=E('small');
const liveStart=d=>Date.parse(d+'T18:15:00+07:00'), liveEnd=d=>Date.parse(d+'T19:00:00+07:00');
function liveStatus(day,text){
  msg.textContent=homeStatus.textContent=text;
  window.royalLiveState?.(day,text);
}
async function poll(manual=false){
  if(busy)return;
  const day=nowDay(), time=Date.now();
  if(!manual&&(document.hidden||!auto.checked||time<liveStart(day)||time>=liveEnd(day)||rows.some(r=>r[0]===day)))return;
  busy=true;
  try{
    let api, error;
    try{
      const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),4500);
      try{
        const res=await fetch('https://api.xosovnm.net/api/live/today?region=mien-bac&_t='+Date.now(),{cache:'no-store',signal:ctl.signal});
        if(!res.ok)throw Error('HTTP '+res.status);
        api=parseAPI(await res.json(),day);
      }finally{clearTimeout(timeout)}
    }catch(e){error=e}
    const count=a=>a?.flat().filter(Boolean).length||0;
    if(count(api?.partial)){
      window.royalLiveUpdate?.(day,api.partial,'XosoVNM');
      liveStatus(day,api.row?'Đủ 27 số · XosoVNM · Chờ đối chứng':'Đang quay · XosoVNM');
    }
    if(!api?.row){
      try{
        const mn=await window.royalMinhNgoc?.read(day);
        if(mn?.partial){
          window.royalLiveUpdate?.(day,mn.partial,mn.name);
          if(count(mn.partial)>=count(api?.partial)){
            liveStatus(day,count(mn.partial)===27?'Đủ 27 số · Minh Ngọc · Chờ đối chứng':'Đang quay · Minh Ngọc');
            if(count(mn.partial)===27)notifyLive(day,mn.partial[0][0]);
          }
        }else if(!count(api?.partial))liveStatus(day,'Chưa có số mới · Minh Ngọc vẫn đang chờ');
      }catch{
        if(!count(api?.partial))liveStatus(day,error?'Chưa lấy được LIVE · Thử lại tự động':'Chưa có số mới · Thử lại tự động');
      }
      return;
    }
    if(api.db)notifyLive(day,api.db);
    if(time>=Date.parse(day+'T18:35:00+07:00')){
      const old=rows.find(r=>r[0]===day);
      if(old){
        if(JSON.stringify(old)!==JSON.stringify(api.row))throw Error('Xung đột dữ liệu');
        liveStatus(day,'Đã có kết quả · Khớp XosoVNM');
      }else if(manual&&confirm('API đủ 27 số, chưa đối chứng độc lập. Nhập kết quả?')){
        importRows(api.row);
        liveStatus(day,'Đã nhập API · Chưa đối chứng độc lập');
      }
    }
  }catch(e){liveStatus(day,'LIVE lỗi: '+e.message+' · Giữ kết quả đang có')}
  finally{busy=false}
}
// LIVE notifications use only immutable pre-draw snapshots.
const prefKey='royalLiveNoticePrefs', noticeKey='royalLiveNoticeSeen';
function loadPref(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch{return d}}
let prefs=loadPref(prefKey,{enabled:true,sound:false,vibrate:true}), audio;
function liveChecks(day,db){let x=read()[day], n2=db.slice(-2), n3=db.slice(-3), n4=db.slice(-4), a=[];const add=(label,n,list)=>a.push({label,n,win:Array.isArray(list)?list.includes(n):null});add('2D',n2,x?.tails);add('Càng 3D',n3[0],x?prefixes(x,keys[2]):null);add('Đầu 4D',n4.slice(0,2),x?prefixes(x,keys[5]):null);add('3D',n3,x?.sets?.[keys[2]]);add('4D',n4,x?.sets?.[keys[5]]);for(let k of extraKeys)if(Array.isArray(x?.sets?.[k])){add(k+' đầu',n4.slice(0,2),prefixes(x,k));add(k,n4,x.sets[k])}if(Array.isArray(x?.top)){let rank=x.top.indexOf(n2)+1;a.push({label:'TOP ĐỀ',n:rank?'#'+rank:'—',win:rank>0&&rank<=50})}for(let [k,v] of Object.entries(x?.otherSets||{}))add(k,n2,v);return a}
let banner=E('section');banner.id='royal-live-notice';banner.hidden=true;banner.style.cssText='position:fixed;top:12px;left:3%;width:94%;max-height:75dvh;overflow:auto;z-index:1000;box-sizing:border-box;box-shadow:0 8px 30px #0009;border:1px solid #e9cb88;border-radius:14px;padding:12px';document.body.append(banner);
function showNotice(day,db,a,example=false){if(!example){let h=loadPref('royalNoticeHistory37',{});h[day]={db,a};localStorage.setItem('royalNoticeHistory37',JSON.stringify(h));}banner.replaceChildren(E('h3','♛ ROYAL LIVE · '+day),E('small',example?'THỬ THÔNG BÁO':'Kết quả tạm thời · Chờ xác minh'));let title=E('h2',db);title.style.cssText='text-align:center;font-size:36px';banner.append(title);for(let v of a){let line=E('p',v.label+' · '+v.n+' · '+(v.win===null?'Chưa khóa':status(v.win)));line.className=cls(v.win);banner.append(line)}banner.append(B('Đóng',()=>banner.hidden=true));banner.hidden=false}
function notifyLive(day,db){if(!prefs.enabled)return;let seen=loadPref(noticeKey,{});if(seen[day]===db)return;let a=liveChecks(day,db);showNotice(day,db,a);seen[day]=db;localStorage.setItem(noticeKey,JSON.stringify(seen));if(prefs.vibrate)navigator.vibrate?.(a.some(v=>v.win===true)?[150,80,150]:250);if(prefs.sound&&audio?.state==='running'){let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=a.some(v=>v.win===true)?660:330;g.gain.value=.12;o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.25)}if(typeof Notification!=='undefined'&&Notification.permission==='granted'&&navigator.serviceWorker){navigator.serviceWorker.getRegistration().then(reg=>reg?.showNotification('ROYAL LIVE · ĐB '+db,{body:a.slice(0,5).map(v=>v.label+': '+(v.win===null?'Chưa khóa':status(v.win))).join(' | ')+' · Tạm thời',tag:'royal-live-'+day,icon:'./icon-192.png'})).catch(()=>{})}}
let ns=E('details');ns.append(E('summary','Thông báo kết quả LIVE'));for(let [k,l] of [['enabled','Thông báo LIVE'],['sound','Âm thanh'],['vibrate','Rung']]){let c=E('input');c.type='checkbox';c.checked=prefs[k];c.onchange=async()=>{prefs[k]=c.checked;localStorage.setItem(prefKey,JSON.stringify(prefs));if(k==='sound'&&c.checked){try{audio=audio||new AudioContext();await audio.resume()}catch{}}};let label=E('label',l);label.prepend(c);ns.append(label,E('br'))}ns.append(B('Cho phép thông báo điện thoại',async()=>{if(typeof Notification==='undefined')return alert('Thiết bị không hỗ trợ');alert('Quyền thông báo: '+await Notification.requestPermission())}),B('Thử thông báo',()=>showNotice(nowDay(),'28649',[{label:'2D',n:'49',win:null},{label:'Càng 3D',n:'6',win:null},{label:'Đầu 4D',n:'86',win:null}],true)));live.append(ns);

window.royalReplayNotice=day=>{let h=loadPref('royalNoticeHistory37',{}),d=day||Object.keys(h).sort().at(-1);if(h[d])showNotice(d,h[d].db,h[d].a);else alert('Chưa có thông báo đã lưu')};window.royalLivePoll=()=>poll(true);
window.royalCEPrefixes=r=>{let c=take(r[12],4),e=e3(r),cp=cross(take(r[20],3),c),ep=cross(take(r[3],4),e);return {...Object.fromEntries(keys.map((k,i)=>[k,unique([...[c3(r),e,c3(r)+e,cp,ep,[...cp,...ep]][i]])])),...royal4Pairs(r)}};
let original=render;render=function(){original();refresh();let home=document.querySelector('.royalhome');if(home)home.append(homeStatus)};refresh();document.addEventListener('click',e=>{if(e.target.closest('.royalnav')){refresh();let home=document.querySelector('.royalhome');if(home)home.append(homeStatus)}});setInterval(()=>poll(),12000);setInterval(autoLock,1000);function resumeLive(){if(document.hidden)return;autoLock();poll();}document.addEventListener('visibilitychange',resumeLive);window.addEventListener('focus',resumeLive);window.addEventListener('pageshow',resumeLive);window.addEventListener('online',resumeLive);resumeLive();
})();
