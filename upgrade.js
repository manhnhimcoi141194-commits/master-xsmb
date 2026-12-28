/* Independent, immutable pre-draw snapshots and API adapter. */
(()=>{
const $=id=>document.getElementById(id), E=(t,s)=>{let e=document.createElement(t);if(s!==undefined)e.textContent=s;return e}, B=(s,f)=>{let e=E('button',s);e.onclick=f;return e}, unique=a=>[...new Set(a)].sort(), key='royalCEHistory6913', nowDayFormatter=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}), nowDay=()=>nowDayFormatter.format(new Date()), cutoff=d=>Date.parse(d+'T18:15:00+07:00');
const read=()=>{try{return JSON.parse(localStorage.getItem(key)||'{}')}catch{return {}}}, write=x=>localStorage.setItem(key,JSON.stringify(x));
const keys=['3D C','3D E','3D HỢP C+E','4D C','4D E','4D HỢP C+E'];
const extraKeys=[royal3New,royal4New];
function current(){let r=rows[+$('day').value],sets=Object.fromEntries([...keys,...extraKeys].map(k=>[k,[...(report.find(x=>x.name===k)?.a||[])]]));return {date:next(r[0]),source:$('src').value,savedAt:new Date().toISOString(),sets,tails:[...(window.royalExportBase||unique(sets[keys[2]].concat(sets[keys[5]]).map(n=>n.slice(-2))))],prefixes:window.royalCEPrefixes?.(r)||{},adaptive:royalAdaptiveHead(r),config:window.royalCEConfig?.()||{},top:topRank(r),otherSets:Object.fromEntries(report.filter(x=>/^(PA1|2D-A)/.test(x.name)).map(x=>[x.name,[...x.a]]))}}
function lock(automatic=false){let x=current(),h=read(),t=Date.now(),day=nowDay();let fail=m=>{if(!automatic)alert(m);return false};if(h[x.date])return fail('Kỳ này đã khóa; không ghi đè.');if(t>=cutoff(x.date)||rows.some(r=>r[0]===x.date))return fail('Đã qua hạn khóa 18:15 VN.');if(!automatic&&!window.royalLockWindow.allowed(x.date,t))return fail('Ngoài khung chốt 21:00–20:14 JP');if(automatic&&(x.date!==day||t<Date.parse(day+'T18:14:00+07:00')))return false;if(!x.tails.length||(x.config.mode3&&!x.sets[x.config.mode3]?.length)||(x.config.mode4&&!x.sets[x.config.mode4]?.length))return fail('Dàn 2D, 3D hoặc 4D rỗng.');if(!x.adaptive.ready){if(x.config.mode4===royal4New)return fail('Chưa đủ 180 kỳ nguồn cho 5N; chờ tải lịch sử.');delete x.sets[royal4New];delete x.prefixes[royal4New]}write({...h,[x.date]:x});refresh();return true}
window.royalCELock=()=>lock(false);
function autoLock(){if(document.hidden)return;let day=nowDay(),t=Date.now();if(t<Date.parse(day+'T18:14:00+07:00')||t>=cutoff(day)||read()[day])return;let r=rows[+$('day').value];if(!r||next(r[0])!==day)return;lock(true)}
function legacy(){let h=read(),changed=false;for(let x of records){if(h[x.target]||!(Date.parse(x.savedAt)<cutoff(x.target))||!keys.every(k=>Array.isArray(x.sets?.[k])))continue;let sets=Object.fromEntries(keys.map(k=>[k,x.sets[k]]));h[x.target]={date:x.target,savedAt:x.savedAt,source:'Bản khóa cũ',sets,tails:unique(sets[keys[2]].concat(sets[keys[5]]).map(n=>n.slice(-2)))};changed=true}if(changed)write(h)}
function prefixes(x,k){return x.prefixes?.[k]||unique((x.sets[k]||[]).map(n=>n.slice(0,-2)))}
function result(x,r,k){let p=prefixes(x,k),n=r?.[1].slice(k[0]==='3'?-3:-4),head=n?.slice(0,-2);return {p,n,head,win:n?p.includes(head):null,full:n&&!x.replay?x.sets[k].includes(n):null,tail:n&&!x.replay?x.tails.includes(n.slice(-2)):null}}
const status=v=>v===null?'—':v?'WIN':'MISS', cls=v=>v===null?'':v?'win':'miss';
let host=E('section');host.id='ce-history-new';let open=new Set(),limit=35;function detail(label,id){let d=E('details');d.append(E('summary',label));d.open=open.has(id);d.ontoggle=()=>{if(d.isConnected)d.open?open.add(id):open.delete(id)};return d}
function historyRows(){const map=new Map(rows.map(r=>[r[0],r]));return [...map.values()].filter(r=>/^\d{5}$/.test(r[1])&&r[0]<=rows[+$('day').value][0]).sort((a,b)=>b[0].localeCompare(a[0])).filter(r=>{let d=new Date(r[0]+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);let p=map.get(d.toISOString().slice(0,10));return p&&p.length===28&&p.slice(1).every(n=>/^\d{2,5}$/.test(n))}).slice(0,limit||Infinity).map(r=>{let d=new Date(r[0]+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);let p=map.get(d.toISOString().slice(0,10));return {date:r[0],source:'Hồi cứu kỳ trước '+p[0],savedAt:'',replay:true,prefixes:royalCEHeadMap(p),sets:Object.fromEntries([...keys,...extraKeys].map(k=>[k,[]])),tails:[]}})}
function stats(a){let w=a.filter(v=>v===true).length,m=a.filter(v=>v===false).length,run=0,miss=0,mw=0,mm=0;for(let v of [...a].reverse()){run=v===true?run+1:0;miss=v===false?miss+1:0;mw=Math.max(mw,run);mm=Math.max(mm,miss)}return `${w} WIN / ${m} MISS · ${w+m?(100*w/(w+m)).toFixed(1)+'%':'—'} · MAX ${mw}/${mm}`}
function refresh(){legacy();let ce=$('panel-ce');if(!ce)return;const slot=$('ce-audit-slot')||ce;slot.append(host);host.replaceChildren();let h=read(),r=rows[+$('day').value],date=next(r[0]),locked=!!h[date],quick=$('ce-quick-lock'),note=$('ce-quick-status');if(quick){quick.disabled=locked||Date.now()>=cutoff(date);quick.textContent=locked?'Đã khóa':'Khóa dàn'}if(note)note.textContent=date+' · '+(locked?'Đã khóa · Không ghi đè':Date.now()>=cutoff(date)?'Đã qua giờ khóa':'Tự khóa 20:14 JP');if(!quick)host.append(B('Khóa dàn',()=>lock(false)));let periods=E('div');periods.className='r13-tabs';for(let n of [7,15,30,35,60,90,180,0]){let b=B(n?n+' kỳ':'Tất cả',()=>{limit=n;refresh()});b.classList.toggle('active',limit===n);periods.append(b)}let audit=detail('Thống kê riêng hàng trăm / hàng nghìn','prefixAudit');audit.append(periods,E('small','Tính theo công thức gốc; không sử dụng bản khóa.'));host.append(audit);let built=false;const originalToggle=audit.ontoggle;audit.ontoggle=()=>{originalToggle?.();if(audit.open)fillAudit()};if(audit.open)fillAudit();function fillAudit(){if(built)return;built=true;let a=historyRows();if(window.royalNativePrefixHistory)audit.append(window.royalNativePrefixHistory(r[0],limit));for(let k of [keys[2],keys[5],...extraKeys]){let subset=a.filter(x=>Array.isArray(x.sets[k]));let d=detail(extraKeys.includes(k)?k:k[0]==='3'?'Lịch sử càng 3D':'Lịch sử đầu 4D',k);d.append(E('p',stats(subset.map(x=>result(x,rows.find(r=>r[0]===x.date),k).win))));for(let x of subset){let z=result(x,rows.find(r=>r[0]===x.date),k),q=detail(`${x.date} · ${z.head||'—'} · ${z.p.length}s · ${status(z.win)}`,k+x.date);q.firstChild.className=cls(z.win);let g=E('div');g.className='prefixgrid';g.style.gridTemplateColumns='repeat(8,1fr)';for(let n of z.p){let s=E('span',n);if(n===z.head)s.className='win';g.append(s)}q.append(g,E('small','Nguồn '+x.source+' · '+x.savedAt));d.append(q)}audit.append(d)}let d=detail('Phân tích WIN/MISS','analysis');for(let x of a){let r=rows.find(r=>r[0]===x.date),q=detail(x.date+' · '+(r?.[1]||'Chờ'),x.date);for(let k of [...keys,...extraKeys].filter(k=>Array.isArray(x.sets[k]))){let z=result(x,r,k),p=E('p',k+' · '+z.p.join(' ')+' | '+status(z.win)+' | 2D '+status(z.tail)+' | Full '+status(z.full));p.className=cls(z.full);q.append(p)}q.append(E('small','Chỉ kiểm định càng/đầu; không tính WIN toàn dàn'));d.append(q)}audit.append(d);let exp=detail('Xuất ảnh PNG','png');for(let k of [keys[2],keys[5],...extraKeys])exp.append(B('PNG '+k,()=>window.previewRoyalPNG('HỒI CỨU · '+k,[{label:k[0]==='3'?'CÀNG 3D':'ĐẦU 4D',data:a.filter(x=>Array.isArray(x.sets[k])).map(x=>{let z=result(x,rows.find(r=>r[0]===x.date),k);return {date:x.date,db:z.head||'—',count:z.p.length,status:status(z.win)}})}],'individual')));exp.append(B('PNG gộp',()=>window.previewRoyalPNG('HỒI CỨU CÀNG/ĐẦU 3D–4D',a.map(x=>{let r=rows.find(r=>r[0]===x.date),z=result(x,r,keys[2]),q=result(x,r,keys[5]);return {date:x.date,values:[r?.[1].slice(-2)||'—',z.head||'—',q.head||'—'],st:[z.tail,z.win,q.win]}}),true)));for(const [k,label] of [['nghin','PNG nghìn 5N/BS3/7N'],['tram','PNG trăm 6T/5T'],['3d','PNG 3D mới'],['4d','PNG 4D mới']])exp.append(B(label,()=>audit.querySelector('.royal-digit-history-native')?.royalExportDigitHistory?.(k)));audit.append(exp)}}
let backup=E('details');backup.append(E('summary','Sao lưu lịch sử 3D–4D'),B('Xuất JSON',()=>{let u=URL.createObjectURL(new Blob([JSON.stringify(read())],{type:'application/json'}));download(u,'royal-ce-history.json');setTimeout(()=>URL.revokeObjectURL(u),60000)}));let restore=E('input');restore.type='file';restore.accept='.json';restore.onchange=async()=>{try{let a=JSON.parse(await restore.files[0].text()),h=read();for(let [d,x] of Object.entries(a)){if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||x.date!==d||!(Date.parse(x.savedAt)<cutoff(d))||!keys.every(k=>Array.isArray(x.sets?.[k])&&x.sets[k].every(n=>typeof n==='string'&&new RegExp('^\\d{'+k[0]+'}$').test(n)))||!Array.isArray(x.tails))throw Error('Bản sao không hợp lệ');if(!h[d])h[d]=x}write(h);refresh()}catch(e){alert(e.message)}};backup.append(restore);$('panel-settings').append(backup);
const normalizeLiveDate=value=>{let s=String(value??'').trim(),m;if((m=s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:$|[T ])/)))return `${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;if((m=s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/)))return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;return null};
const parseAPI=(v,day)=>{let candidates=[v?.data,v].flatMap(o=>Array.isArray(o)?o:[o]).filter(Boolean);let o=candidates.find(o=>normalizeLiveDate(o.date??o.drawDate??o.draw_date??o.resultDate??o.result_date??o.ngay)===day);if(!o)throw Error('Sai ngày API (nhận '+candidates.map(o=>String(o.date??'thiếu ngày')).join(', ')+'; cần '+day+')');let p=o.data??o.results??o,db=p?.db?.[0];let groups=['db','g1','g2','g3','g4','g5','g6','g7'],counts=[1,1,2,6,4,6,3,4],width=[5,5,5,5,4,4,3,2];let complete=groups.every((k,i)=>Array.isArray(p?.[k])&&p[k].length===counts[i]&&p[k].every(n=>typeof n==='string'&&new RegExp('^\\d{'+width[i]+'}$').test(n)));return {partial:groups.map((k,i)=>Array.from({length:counts[i]},(_,j)=>{let n=p?.[k]?.[j];return typeof n==='string'&&new RegExp('^\\d{'+width[i]+'}$').test(n)?n:null})),db:/^\d{5}$/.test(db||'')?db:null,row:complete?[day,...groups.flatMap(k=>p[k])]:null}};window.royalParseAPI=parseAPI;
let live=E('section'),msg=E('p','Chưa kiểm tra API'),busy=false;live.append(E('h3','AUTO LIVE · Đa nguồn'),msg);let auto=E('input');auto.type='checkbox';auto.checked=localStorage.getItem('royalLiveAuto')!=='0';auto.onchange=()=>{localStorage.setItem('royalLiveAuto',auto.checked?'1':'0');if(auto.checked)poll()};let label=E('label',' Tự kiểm tra khi APP mở');label.prepend(auto);live.append(label,B('Kiểm tra LIVE',()=>poll(true)));$('panel-settings').append(live);let homeStatus=E('small');const diagnostics=E('details'),diagnosticList=E('div');diagnostics.append(E('summary','Chi tiết nguồn đồng bộ'),diagnosticList);live.append(diagnostics);diagnosticList.style.cssText='font-size:12px;opacity:.85;overflow-wrap:anywhere';
const liveStart=d=>Date.parse(d+'T18:15:00+07:00'), liveEnd=d=>Date.parse(d+'T19:00:00+07:00');
function liveStatus(day,text){
  msg.textContent=homeStatus.textContent=text;
  window.royalLiveState?.(day,text);
}
const liveCounts=[1,1,2,6,4,6,3,4],liveWidths=[5,5,5,5,4,4,3,2];
function liveValid(row,day){
  return Array.isArray(row)&&row.length===28&&row[0]===day&&liveCounts.flatMap((n,i)=>Array(n).fill(liveWidths[i])).every((w,i)=>typeof row[i+1]==='string'&&row[i+1].length===w&&/^\d+$/.test(row[i+1]));
}
function liveGroups(row){let offset=1;return liveCounts.map(n=>{const a=row.slice(offset,offset+n);offset+=n;return a})}
function parseKQNet(page,day){
  const doc=new DOMParser().parseFromString(page,'text/html'),id='kq-xsmb-'+day,boxes=doc.querySelectorAll('[id="'+id+'"]');
  if(boxes.length!==1)throw Error('Sai ngày Ketquaxoso.net');
  const box=boxes[0],heading=box.querySelector('h2')?.textContent||'',date=day.split('-').reverse().join('/');
  if(!heading.includes('XSMB')||!heading.includes(date))throw Error('Sai ngày Ketquaxoso.net');
  const groups=['db','g1','g2','g3','g4','g5','g6','g7'],partial=liveCounts.map(n=>Array(n).fill(null)),seen=new Set();
  const table=box.querySelector('table.table-result');
  if(!table)throw Error('Thiếu bảng kết quả Ketquaxoso.net');
  for(const el of table.querySelectorAll('span.lh-n[data-lh]')){
    const m=el.getAttribute('data-lh').match(/^xsmb\|([a-z0-9]+)\|(\d+)$/),g=m?groups.indexOf(m[1]):-1,j=m?Number(m[2]):-1;
    if(g<0||j>=liveCounts[g]||seen.has(g+':'+j))throw Error('Sai/trùng vị trí giải Ketquaxoso.net');
    seen.add(g+':'+j);
    const value=el.textContent.trim();
    if(/^\d+$/.test(value)&&value.length===liveWidths[g])partial[g][j]=value;
    else if(value&&/^\d+$/.test(value))throw Error('Sai độ dài giải Ketquaxoso.net');
  }
  const row=[day,...partial.flat()];
  return {partial,row:liveValid(row,day)?row:null};
}
async function liveFetch(url,kind='json'){
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),6500);
  try{const res=await fetch(url,{cache:'no-store',credentials:'omit',signal:ctl.signal});if(!res.ok)throw Error('HTTP '+res.status);return await res[kind]()}finally{clearTimeout(timer)}
}
function liveFeedURLs(){
  const urls=[new URL('stl-results.json',document.baseURI).href];
  const u=new URL(urls[0]),m=u.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
  if(m){const parts=u.pathname.split('/').filter(Boolean),repo=parts.length>1?parts[0]:u.hostname;
    if(/^[a-z0-9_.-]+$/i.test(repo))urls.push('https://raw.githubusercontent.com/'+m[1]+'/'+repo+'/HEAD/stl-results.json')}
  return urls.map(url=>{const u=new URL(url);u.searchParams.set('_t',String(Math.floor(Date.now()/30000)));return u.href});
}
function liveFeedRow(payload,day){
  if(payload?.schema!==1||!Array.isArray(payload.mb))return null;
  const found=payload.mb.filter(x=>x?.station==='mien-bac'&&liveValid(x.row,day));
  if(!found.length)return null;
  if(found.some(x=>JSON.stringify(x.row)!==JSON.stringify(found[0].row)))throw Error('Kho kết quả có dữ liệu mâu thuẫn');
  return found[0].row;
}
async function poll(manual=false,requestedDay){
  if(busy)return;
  const today=nowDay(),day=manual&&/^\d{4}-\d{2}-\d{2}$/.test(requestedDay||'')&&requestedDay<=today?requestedDay:today,time=Date.now();
  if(time<liveStart(day)){if(manual)liveStatus(day,'Chưa đến giờ quay');return}
  const existing=rows.find(r=>liveValid(r,day));
  const labelSaved=()=>{const source=window.royalResultEvidence?.(existing);return 'Đã có 27/27 · '+(source||'Dữ liệu APP')};
  if(!manual&&existing){liveStatus(day,labelSaved());return}
  if(!manual&&(document.hidden||!auto.checked))return;
  busy=true;
  const settled=time>=Date.parse(day+'T18:35:00+07:00'),candidates=[],reports=[];
  const count=a=>a?.flat().filter(Boolean).length||0;
  const capture=(source,partial,row)=>{if(count(partial))window.royalLiveUpdate?.(day,partial,source);if(liveValid(row,day))candidates.push({source,row});reports.push(source+': '+(count(partial)||0)+'/27')};
  const attempt=async(source,fn)=>{try{await fn()}catch(e){reports.push(source+': '+(e?.name==='AbortError'?'quá thời gian':e?.message?.startsWith('HTTP ')?e.message:e instanceof TypeError?'không truy cập được (mạng/CORS)':'chưa nhận được dữ liệu đúng ngày'))}};
  try{
    liveStatus(day,'Đang đồng bộ · Kiểm tra đúng ngày');
    const tasks=[];
    tasks.push(attempt('Ketquaxoso.net',async()=>{const k=parseKQNet(await liveFetch('https://ketquaxoso.net/xsmb-'+day.split('-').reverse().join('-'),'text'),day);capture('Ketquaxoso.net',k.partial,k.row)}));
    if(day===today){
      tasks.push(attempt('Minh Ngọc',async()=>{const mn=await window.royalMinhNgoc?.read(day);capture('Minh Ngọc',mn?.partial,count(mn?.partial)===27?[day,...mn.partial.flat()]:null)}));
      tasks.push(attempt('XosoVNM LIVE',async()=>{const api=parseAPI(await liveFetch('https://api.xosovnm.net/api/live/today?region=mien-bac&_t='+Date.now()),day);capture('XosoVNM LIVE',api.partial,api.row)}));
    }
    if(settled){
      tasks.push(attempt('XosoVNM ngày',async()=>{const date=day.split('-').reverse().join('/'),api=parseAPI(await liveFetch('https://api.xosovnm.net/api/lottery/region/mien-bac?'+new URLSearchParams({date,limit:'1'})),day);capture('XosoVNM ngày',api.partial,api.row)}));
      for(const url of liveFeedURLs()){const source=url.includes('raw.githubusercontent.com')?'Kho GitHub RAW':'Kho JSON APP';tasks.push(attempt(source,async()=>{const row=liveFeedRow(await liveFetch(url),day);capture(source,row?liveGroups(row):null,row)}));}
      tasks.push(attempt('MASTER CSV',async()=>{const csv=await liveFetch(new URL('xsmb.csv',document.baseURI).href,'text'),row=csv.split(/\r?\n/).map(l=>l.trim().split(',')).find(r=>liveValid(r,day));capture('MASTER CSV',row?liveGroups(row):null,row)}));
    }
    await Promise.all(tasks);
    diagnosticList.replaceChildren(E('small','Kiểm tra '+new Date().toLocaleTimeString('vi-VN',{timeZone:'Asia/Tokyo',hour12:false})+' JP · '+day),...reports.map(t=>E('p',t)));
    const candidate=candidates[0]?.row;
    if(!candidate){liveStatus(day,existing?labelSaved()+' · Nguồn online chưa trả đủ':'Chưa đủ 27 giải · Tự thử lại');msg.title=homeStatus.title=reports.join(' · ');return;}
    if(!settled){liveStatus(day,'Đủ 27 số · Chờ 18:35 VN');return;}
    if(candidates.some(x=>JSON.stringify(x.row)!==JSON.stringify(candidate)))throw Error('Các nguồn khác nhau · Chờ đối chứng');
    const old=rows.find(r=>r[0]===day);
    if(old&&JSON.stringify(old)!==JSON.stringify(candidate))throw Error('Xung đột kỳ đã lưu');
    const sources=[...new Set(candidates.map(x=>x.source))];
    if(!old)importRows(candidate);
    const evidence=window.royalResultEvidence?.(candidate);
    liveStatus(day,'Đã lưu 27/27 · '+(evidence||sources.join(' + '))+(evidence?'':sources.length===1?' · Một nguồn':' · Bản dữ liệu trùng khớp'));
  }catch(e){liveStatus(day,'LIVE: '+e.message+' · Giữ dữ liệu đang có')}
  finally{busy=false}
}
// LIVE notifications use only immutable pre-draw snapshots.
const prefKey='royalLiveNoticePrefs', noticeKey='royalLiveNoticeSeen';
function loadPref(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch{return d}}
let prefs=loadPref(prefKey,{enabled:true,sound:false,vibrate:true}), audio;
function liveChecks(day,db){let x=read()[day], n2=db.slice(-2), n3=db.slice(-3), n4=db.slice(-4), a=[];const add=(label,n,list)=>a.push({label,n,win:Array.isArray(list)?list.includes(n):null});add('2D',n2,x?.tails);add('Càng 3D',n3[0],x?prefixes(x,keys[2]):null);add('Đầu 4D',n4.slice(0,2),x?prefixes(x,keys[5]):null);add('3D',n3,x?.sets?.[keys[2]]);add('4D',n4,x?.sets?.[keys[5]]);for(let k of extraKeys)if(Array.isArray(x?.sets?.[k])){let n=k===royal3New?n3:n4;add(k+(k===royal3New?' càng':' đầu'),n.slice(0,-2),prefixes(x,k));add(k,n,x.sets[k]);if(k===royal4New&&x.adaptive?.heads)add('Hàng nghìn 5N',n4[0],x.adaptive.heads)}if(Array.isArray(x?.top)){let rank=x.top.indexOf(n2)+1;a.push({label:'TOP ĐỀ',n:rank?'#'+rank:'—',win:rank>0&&rank<=50})}for(let [k,v] of Object.entries(x?.otherSets||{}))add(k,n2,v);return a}
let banner=E('section');banner.id='royal-live-notice';banner.hidden=true;banner.style.cssText='position:fixed;top:12px;left:3%;width:94%;max-height:75dvh;overflow:auto;z-index:1000;box-sizing:border-box;box-shadow:0 8px 30px #0009;border:1px solid #e9cb88;border-radius:14px;padding:12px';document.body.append(banner);
function showNotice(day,db,a,example=false){if(!example){let h=loadPref('royalNoticeHistory37',{});h[day]={db,a};localStorage.setItem('royalNoticeHistory37',JSON.stringify(h));}banner.replaceChildren(E('h3','♛ ROYAL LIVE · '+day),E('small',example?'THỬ THÔNG BÁO':'Kết quả tạm thời · Chờ xác minh'));let title=E('h2',db);title.style.cssText='text-align:center;font-size:36px';banner.append(title);for(let v of a){let line=E('p',v.label+' · '+v.n+' · '+(v.win===null?'Chưa khóa':status(v.win)));line.className=cls(v.win);banner.append(line)}banner.append(B('Đóng',()=>banner.hidden=true));banner.hidden=false}
function notifyLive(day,db){if(!prefs.enabled)return;let seen=loadPref(noticeKey,{});if(seen[day]===db)return;let a=liveChecks(day,db);showNotice(day,db,a);seen[day]=db;localStorage.setItem(noticeKey,JSON.stringify(seen));if(prefs.vibrate)navigator.vibrate?.(a.some(v=>v.win===true)?[150,80,150]:250);if(prefs.sound&&audio?.state==='running'){let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=a.some(v=>v.win===true)?660:330;g.gain.value=.12;o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.25)}if(typeof Notification!=='undefined'&&Notification.permission==='granted'&&navigator.serviceWorker){navigator.serviceWorker.getRegistration().then(reg=>reg?.showNotification('ROYAL LIVE · ĐB '+db,{body:a.slice(0,5).map(v=>v.label+': '+(v.win===null?'Chưa khóa':status(v.win))).join(' | ')+' · Tạm thời',tag:'royal-live-'+day,icon:'./icon-192.png'})).catch(()=>{})}}
let ns=E('details');ns.append(E('summary','Thông báo kết quả LIVE'));for(let [k,l] of [['enabled','Thông báo LIVE'],['sound','Âm thanh'],['vibrate','Rung']]){let c=E('input');c.type='checkbox';c.checked=prefs[k];c.onchange=async()=>{prefs[k]=c.checked;localStorage.setItem(prefKey,JSON.stringify(prefs));if(k==='sound'&&c.checked){try{audio=audio||new AudioContext();await audio.resume()}catch{}}};let label=E('label',l);label.prepend(c);ns.append(label,E('br'))}ns.append(B('Cho phép thông báo điện thoại',async()=>{if(typeof Notification==='undefined')return alert('Thiết bị không hỗ trợ');alert('Quyền thông báo: '+await Notification.requestPermission())}),B('Thử thông báo',()=>showNotice(nowDay(),'28649',[{label:'2D',n:'49',win:null},{label:'Càng 3D',n:'6',win:null},{label:'Đầu 4D',n:'86',win:null}],true)));live.append(ns);

window.royalReplayNotice=day=>{let h=loadPref('royalNoticeHistory37',{}),d=day||Object.keys(h).sort().at(-1);if(h[d])showNotice(d,h[d].db,h[d].a);else alert('Chưa có thông báo đã lưu')};window.royalLivePoll=d=>poll(true,d);
window.royalCEPrefixes=r=>Object.fromEntries(Object.entries(royalCEActiveHeadMap(r)).map(([k,a])=>[k,k.startsWith('4D')?royalFourFilter(a,window.royalFourDropped?.(r,k)||[]):a]));
let original=render;render=function(){original();refresh();let home=document.querySelector('.royalhome');if(home)home.append(homeStatus)};refresh();document.addEventListener('click',e=>{if(e.target.closest('.royalnav')){let home=document.querySelector('.royalhome');if(home&&!home.contains(homeStatus))home.append(homeStatus)}});setInterval(()=>poll(),30000);setInterval(autoLock,1000);function resumeLive(){if(document.hidden)return;autoLock();poll();}document.addEventListener('visibilitychange',resumeLive);window.addEventListener('focus',resumeLive);window.addEventListener('pageshow',resumeLive);window.addEventListener('online',resumeLive);resumeLive();
})();
