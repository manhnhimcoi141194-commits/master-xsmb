(()=>{
'use strict';
const dayFormat=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}),day=()=>dayFormat.format(new Date());
const E=(tag,text)=>{let e=document.createElement(tag);if(text!=null)e.textContent=text;return e};
const btn=(t,f)=>{let b=E('button',t);b.type='button';b.onclick=f;return b};
const combo=(a,k)=>k===0?[[]]:a.flatMap((n,i)=>combo(a.slice(i+1),k-1).map(b=>[n,...b]));
const uniq=a=>[...new Set((a||[]).filter(n=>/^\d{2}$/.test(n)))];
const fmt=n=>n.toLocaleString('vi-VN'),signed=n=>(n>0?'+':'')+fmt(n);
const rates=[0,0,17,65,188],main=[0,44,2,3,4];
const stlUnion=r=>r?.trial?.stl?.length?uniq([...(r.trialBaseStl||r.lo?.[1]||[]),...r.trial.stl]):[];
const compareIds=[1,10,17,2],compareLabels=['STL V7 cũ','STL thử','STL HỢP','V7'];
// Original snapshots remain unchanged. The V7 X3 view is derived ONLY from locked V7.
// Legacy oversized combinations remain accessible but are never presented as V7 X3/X4.
const defs=[
 ['BTL',0,r=>r.lo?.[0]],['STL V7 · cũ',0,r=>r.lo?.[1]],['TỨ THỦ V7',0,r=>r.lo?.[2]],
 ['XIÊN 2 V7',2,r=>r.lo?.[2],100000],['XIÊN 3 V7',3,r=>r.lo?.[2],25000],
 ['X3 cũ · dàn rộng',3,r=>r.xi?.[1],1000],['X4 cũ · dàn rộng',4,r=>r.xi?.[2],1000],
 ['V11 · X2 thử',2,r=>r.trial?.v11,1000],['TOP4 · X2 thử',2,r=>r.trial?.top4,1000],
 ['BTL thử',0,r=>r.trial?.btl],['STL thử',0,r=>r.trial?.stl],
 ...[0,1,2,3].map(i=>['TOP'+(i+1),0,r=>r.trial?.top4?.slice(i,i+1)]),
 ['5 số · X2 thử',2,r=>r.trial?.five,1000],['5 số · X3 thử',3,r=>r.trial?.five,1000],['STL HỢP',0,stlUnion],['STL HỢP · X2',2,stlUnion,1000],['STL HỢP · X3',3,stlUnion,1000],
 ['HỢP 6',0,r=>r.trial?.hop6],['HỢP 6 · X2',2,r=>r.trial?.hop6,46000],['HỢP 6 · X3',3,r=>r.trial?.hop6,35000],['HỢP 6 · X4',4,r=>r.trial?.hop6,46000],
 ['HỢP rộng',0,r=>r.trial?.hopWide],['HỢP rộng · X2',2,r=>r.trial?.hopWide,1000],['HỢP rộng · X3',3,r=>r.trial?.hopWide,1000],['HỢP rộng · X4',4,r=>r.trial?.hopWide,1000],
 ['V11 · X3 thử',3,r=>r.trial?.v11,1000],['V11 · X4 thử',4,r=>r.trial?.v11,1000],
 ['TOP4 · X3 thử',3,r=>r.trial?.top4,1000],['TOP4 · X4 thử',4,r=>r.trial?.top4,1000],
 ['5 số · X4 thử',4,r=>r.trial?.five,1000],['V7 · X4 đối chứng',4,r=>r.lo?.[2],1000],
 ['STL gốc · X2',2,r=>r.lo?.[1],1000],['STL thử · X2',2,r=>r.trial?.stl,1000],
 ['VIP5 · X2',2,r=>r.vip,1000],['VIP5 · X3',3,r=>r.vip,1000],['VIP5 · X4',4,r=>r.vip,1000],
 ['LÊ8 · X2',2,r=>r.le,1000],['LÊ8 · X3',3,r=>r.le,1000],['LÊ8 · X4',4,r=>r.le,1000],
 ['VIP5',0,r=>r.vip],['LÊ8',0,r=>r.le],['STL · ĐB + G2',0,r=>r.stlDG2]
];
const names=defs.map(d=>d[0]),kinds=defs.map(d=>d[1]),numbers=(r,i)=>uniq(defs[i]?.[2](r)),stakeFor=i=>defs[i]?.[3]||1000;
let data=[],partial={},liveMeta={},signature='',worker,archive=[],locks={},topOpen=-1,liveOpen=-1,loadStatus='Đang tải dữ liệu MASTER',hopRefresh=null;
const STORAGE='royal.module.1';
function readStore(){try{return JSON.parse(localStorage.getItem(STORAGE)||'{}')||{}}catch{return {}}}
locks=readStore().locked||{};
const top=E('section'),mainStatus=E('small'),topGrid=E('div'),topDetail=E('div'),references=E('div'),actions=E('div'),hopBox=E('div');
top.className='u243-top';top.id='royal-tu-thu-inline';topGrid.className='u243-main';topDetail.className='u243-detail';actions.className='u243-actions';references.className='u243-reference';
hopBox.className='u2411-hopbox';const extraRefs=E('details');extraRefs.className='royal-old-loto';extraRefs.append(E('summary','Tham khảo cũ · LÊ8 / VIP5'),references);top.append(E('h3','♛ TOP LÔ · MIỀN BẮC'),mainStatus,topGrid,topDetail,hopBox,actions,extraRefs);
const audit=topAuditPanel();extraRefs.append(audit.d);
const panel=E('details'),scoreTitle=E('summary','ROYAL LIVE SCORE'),grid=E('div'),detail=E('div'),status=E('small'),footer=E('small'),hopLive=E('div'),liveSource=E('small');panel.id='royal-live-score';
panel.className='u241-score u243-live';detail.className='u241-detail';footer.className='u242-total';hopLive.className='u2411-hop-live';panel.append(scoreTitle,status,liveSource,grid,footer,detail,hopLive);liveSource.className='u2427-live-source';grid.className='u247-live-grid';
// Independent STL, computed only from the preceding calendar day's complete MASTER row.
function stlDG2Rows(input){const map=new Map();for(const r of input){let d=new Date(Date.parse(r[0]+'T00:00:00Z')+86400000).toISOString().slice(0,10),x=r[1][0]+r[1].slice(-1),y=r[3].slice(0,2);if(x===y)y=[...y].map(c=>(+c+5)%10).join('');map.set(d,[x,y])}return map}
// U24.78: fixed paper-test branch; separate from V7, old HỢP 6 and Capital.
// Four positions: G2.1 head, G1 middle + DB middle, G3.3 tail, DB 3+5.
// Keep the previously tested G2 shadow fallback if its pair equals DB head+tail.
const H4_STORAGE='royal.hop4.paper.v1',H4_UNIT=100000;
function hop4Rows(input){const map=new Map();for(const r of input){const d=new Date(Date.parse(r[0]+'T00:00:00Z')+86400000).toISOString().slice(0,10),x=r[1][0]+r[1].slice(-1);let y=r[3].slice(0,2);if(y===x)y=[...y].map(c=>(+c+5)%10).join('');const btl=r[1][2]+r[1][4];map.set(d,{source:r[0],btl,a:uniq([y,r[2][2]+r[1][2],r[7].slice(-2),btl])})}return map}
function hop4Store(){try{const x=JSON.parse(localStorage.getItem(H4_STORAGE)||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch{return {}}}
function hop4Snap(date,s){return !!(s&&auditPrelock(date,s)&&s.source===new Date(Date.parse(date+'T00:00:00Z')-86400000).toISOString().slice(0,10)&&Array.isArray(s.a)&&s.a.length>=1&&s.a.length<=4&&uniq(s.a).length===s.a.length)}
function hop4Score(a,z){const v=uniq(a),h=v.map(n=>z.filter(x=>x===n).length),w=v.filter((n,i)=>h[i]>0),all=combo(v,2),won=combo(w,2);return {a:v,h,w,all,won,net:(won.length*17-all.length)*H4_UNIT}}
function hop4History(raw,saved,period,month,lockedOnly){return raw.filter(r=>r.z?.length===27&&r.z.every(n=>/^\d{2}$/.test(n))&&(period!=='month'||r.date.startsWith(month))).slice(period==='month'?0:-Number(period)).flatMap(r=>{const locked=hop4Snap(r.date,saved[r.date]),p=locked?saved[r.date]:r.hop4;if((lockedOnly&&!locked)||!p?.a?.length)return [];return [{date:r.date,source:p.source,locked,...hop4Score(p.a,r.z)}]})}
// BTL = DB positions 3+5 (fixed); STL unchanged, first two distinct H4 positions.
function hop4Loto(r,saved,count){const snap=saved[r.date],valid=hop4Snap(r.date,snap),locked=count===1?!!(valid&&/^\d{2}$/.test(snap.btl||'')&&snap.a.includes(snap.btl)):valid,p=locked?snap:r.hop4;if(!p?.a?.length)return null;const a=count===1?uniq([p.btl]):uniq(p.a).slice(0,count);if((count===4?!a.length:a.length!==count)||!p.a.includes(a[0]))return null;const c=hop4Score(a,r.z||[]);return {date:r.date,source:p.source,locked,...c,total:c.h.reduce((n,h)=>n+h,0)}}
// Royal Live table uses the same date-specific source as the score cards.
window.royalLiveLotoPicks=d=>{
 const r=row(data.find(x=>x.date===d));if(!r)return null;
 const saved=hop4Store();
 return uniq([1,2,4].flatMap(n=>hop4Loto(r,saved,n)?.a||[]));
};
function hop4LotoHistory(raw,saved,count,period,month,lockedOnly=false){return raw.filter(r=>r.z?.length===27&&r.z.every(n=>/^\d{2}$/.test(n))&&(period!=='month'||r.date.startsWith(month))).slice(period==='month'?0:-Number(period)).flatMap(r=>{const q=hop4Loto(r,saved,count);return q&&(!lockedOnly||q.locked)?[q]:[]})}
function hop4LotoDialog(count){const {body}=dialog((count===1?'BTL':count===2?'STL':'TỨ THỦ LÔ')+' · LỊCH SỬ'),bar=E('div'),range=E('select'),mode=E('select'),out=E('div');bar.className='u2472-h4-controls';for(const n of ['month',7,15,30,35,60,90]){const o=E('option',n==='month'?'Tháng này':n+' kỳ');o.value=String(n);range.append(o)}for(const [v,label] of [['raw','Tính lại / bản lưu'],['locked','Chỉ bản thử đã lưu']]){const o=E('option',label);o.value=v;mode.append(o)}range.value='month';mode.value='raw';range.setAttribute('aria-label','Khoảng lịch sử');mode.setAttribute('aria-label','Nguồn lịch sử');bar.append(range,mode);body.append(E('small',count===1?'ĐB vị trí 3–5 thuận, cố định. Chọn theo độ đều tháng 12; chưa có kiểm định độc lập. Bản lưu cũ không có BTL riêng vẫn được giữ nguyên.':count===2?'Hai số đầu khác nhau của dàn tứ thủ. Nếu trùng, lấy vị trí khác tiếp theo.':'Dàn tứ thủ gồm tối đa 4 số riêng biệt; nếu trùng thì không thêm số ngoài công thức. WIN khi về ít nhất 1 số, không đồng nghĩa trúng xiên.'),bar,out);
 const paint=()=>{const rr=hop4LotoHistory(data,hop4Store(),count,range.value,day().slice(0,7),mode.value==='locked');out.replaceChildren();if(!rr.length){out.append(E('small','Chưa có bản thử đủ dữ liệu.'));return}const win=rr.filter(r=>r.w.length).length,nhay=rr.reduce((s,r)=>s+r.total,0),head=E('div');head.className='u2472-h4-summary';for(const [k,v] of [['Ngày trúng',win+'/'+rr.length],['Tỷ lệ',(100*win/rr.length).toFixed(1)+'%'],['Nháy',String(nhay)]]){const t=E('div');t.append(E('small',k),E('strong',v));head.append(t)}out.append(head,E('small','Hồi cứu không chứng minh lợi thế tương lai. ★ bản thử có giờ lưu.'));for(const r of rr.slice().reverse()){const line=E('div');line.className='u2472-h4-day';line.append(E('strong',r.date.slice(8)+'/'+r.date.slice(5,7)+(r.locked?' ★':'')),chips(r.a,r.h,true,true),E('small',r.w.length?'Trúng '+r.w.join(' ')+' · '+r.total+' nháy':'Trượt'));out.append(line)}};range.onchange=mode.onchange=paint;paint()}
function hop4LotoCard(r,count,live=false){const c=hop4Loto(r,hop4Store(),count),b=btn('',()=>hop4LotoDialog(count)),label=count===1?'BẠCH THỦ LÔ':count===2?'SONG THỦ LÔ':'TỨ THỦ LÔ';const hit=!!c?.w.length,done=data.find(x=>x.date===r.date)?.z?.length===27;b.className=live?'u242-tile '+(hit?'u242-win':done&&c?'u242-miss':'u242-wait'):'u243-row '+(hit?'u243-win':done&&c?'u243-miss':'');if(count===4)b.classList.add('royal-ttl-tile');b.setAttribute('aria-label',label+' · lịch sử');const title=E('span',label);title.className='u243-label';const center=chips(c?.a||[],c?.h||[],true,done);center.classList.add('u243-center');const meta=E('small',!c?'Thiếu nguồn':r.z?.length?c.w.length+'/'+c.a.length+' số · '+c.total+' nháy'+(done?'':' · LIVE'):(c.locked?'Đã lưu · LS ›':'Thử nghiệm · LS ›'));meta.className='u243-meta';b.append(title,center,meta);return b}
function hop4Save(r){const now=new Date(Date.now()+25200000).toISOString(),old=hop4Store();if(!r||r.date!==day()||r.z?.length||partial[r.date]?.length||Object.hasOwn(old,r.date)||!r.hop4?.a?.length||!auditPrelock(r.date,{time:now}))return alert('Không thể lưu bản thử: đã khóa, thiếu nguồn hoặc quá giờ.');const snap={time:now,source:r.hop4.source,a:r.hop4.a.slice(),btl:r.hop4.btl};if(!hop4Snap(r.date,snap))return alert('Nguồn không hợp lệ.');try{localStorage.setItem(H4_STORAGE,JSON.stringify({...old,[r.date]:snap}))}catch{return alert('Không lưu được bản thử.')}paint()}
// Actual settled amounts are entered manually; never derived from a forecast or a simulated stake.
const H4_ACTUAL='royal.hop4.actual.v1';
function h4ActualValid(x){return !!(x&&typeof x.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Number.isFinite(Date.parse(x.date))&&new Date(x.date+'T00:00:00Z').toISOString().slice(0,10)===x.date&&Number.isSafeInteger(x.cost)&&x.cost>0&&x.cost<=1000000000&&Number.isSafeInteger(x.received)&&x.received>=0&&x.received<=100000000000)}
function h4ActualRecords(){try{const a=JSON.parse(localStorage.getItem(H4_ACTUAL)||'[]');return Array.isArray(a)?a.filter(h4ActualValid):[]}catch{return []}}
function h4ActualWrite(records){try{localStorage.setItem(H4_ACTUAL,JSON.stringify(records));window.dispatchEvent(new Event('royal-tab-change'));return true}catch{alert('Không lưu được ghi chép thực tế.');return false}}
function h4PairList(c,settled=false){const list=E('div');list.className='u247-combos';const won=new Set(c.won.map(x=>x.join('-')));for(const pair of c.all){const key=pair.join('-'),item=E('span',key);if(won.has(key))item.className='u247-good';else if(settled)item.className='u247-bad';list.append(item)}return list}
function h4ActualDialog(){const {body}=dialog('SỔ X2 THỰC TẾ · HỢP 4'),date=E('input'),cost=E('input'),received=E('input'),form=E('div'),out=E('div');const latest=data.filter(r=>r.z?.length===27).at(-1)?.date||'';date.type='date';date.value=latest;date.max=latest;cost.type=received.type='number';cost.min='1';received.min='0';cost.step=received.step='1';cost.inputMode=received.inputMode='numeric';cost.placeholder='VD: 600000';received.placeholder='VD: 0';form.className='u2472-h4-book';function field(label,input){let e=E('label',label);e.append(input);return e}form.append(field('Ngày đã có kết quả',date),field('Tổng tiền đã chi (đ)',cost),field('Tổng tiền thực nhận (đ)',received));body.append(E('small','Nhập số tiền đã thực sự chi và nhận sau khi có kết quả. Không tự lấy tiền mô phỏng làm giao dịch. Không nhập trùng giao dịch đã ghi ở sổ Xiên cũ.'),form,btn('Lưu ghi chép',()=>{if(date.value===''||cost.value.trim()===''||received.value.trim()==='')return alert('Nhập đủ ngày, chi phí và tiền nhận.');const record={date:date.value,cost:Number(cost.value),received:Number(received.value)};if(!h4ActualValid(record)||!data.some(r=>r.date===record.date&&r.z?.length===27))return alert('Ngày chưa có kết quả đầy đủ hoặc số tiền không hợp lệ.');const old=h4ActualRecords();if(old.some(r=>r.date===record.date)&&!confirm('Thay ghi chép thực tế của ngày này?'))return;if(h4ActualWrite([...old.filter(r=>r.date!==record.date),record])){cost.value=received.value='';paint()}}),out);
 const paint=()=>{out.replaceChildren();const a=h4ActualRecords().sort((a,b)=>b.date.localeCompare(a.date));let c=0,p=0;for(const r of a){c+=r.cost;p+=r.received}out.append(E('p','Đã chi '+fmt(c)+'đ · Đã nhận '+fmt(p)+'đ'),E('strong','Lãi/lỗ thực tế: '+signed(p-c)+'đ'));for(const r of a){const line=E('div');line.className='u2472-h4-book-row';line.append(E('strong',r.date+' · '+signed(r.received-r.cost)+'đ'),E('small','Chi '+fmt(r.cost)+' · Nhận '+fmt(r.received)),btn('Sửa',()=>{date.value=r.date;cost.value=String(r.cost);received.value=String(r.received)}),btn('Xóa',()=>{if(confirm('Xóa ghi chép ngày '+r.date+'?')&&h4ActualWrite(h4ActualRecords().filter(v=>v.date!==r.date)))paint()}));out.append(line)}if(!a.length)out.append(E('small','Chưa có khoản thực tế nào được ghi.'))};paint()}
const h4CapitalEntry=E('div');h4CapitalEntry.className='u2472-h4 h4-ledger-card';h4CapitalEntry.append(btn('Sổ X2 thực tế',h4ActualDialog),btn('Kiểm định X2–X4',hop4Dialog));
function hop4ComboStats(rr,k){return rr.map(r=>({...r,all:combo(r.a,k),won:combo(r.w,k)}))}
function hop4ComboTotal(rr,k){const rs=hop4ComboStats(rr,k);return {days:rs.length,win:rs.filter(r=>r.won.length).length,all:rs.reduce((n,r)=>n+r.all.length,0),won:rs.reduce((n,r)=>n+r.won.length,0)}}
function hop4Dialog(){const {body}=dialog('TỨ THỦ LÔ · KIỂM ĐỊNH X2 / X3 / X4'),bar=E('div'),out=E('div'),range=E('select'),mode=E('select'),kind=E('select');bar.className='u2472-h4-controls';
 for(const n of ['month',7,15,30,35,60,90]){const o=E('option',n==='month'?'Tháng này':n+' kỳ');o.value=String(n);range.append(o)}
 for(const [v,label] of [['raw','Tính lại / bản lưu'],['locked','Chỉ bản thử đã lưu']]){const o=E('option',label);o.value=v;mode.append(o)}
 for(const k of [2,3,4]){const o=E('option','Chi tiết X'+k);o.value=String(k);kind.append(o)}
 range.value='month';mode.value='raw';kind.value='2';range.setAttribute('aria-label','Khoảng lịch sử');mode.setAttribute('aria-label','Loại kiểm định');kind.setAttribute('aria-label','Chi tiết loại xiên');bar.append(range,mode,kind);
 body.append(E('small','Đối chiếu tổ hợp từ toàn bộ tứ thủ lô từng kỳ, không phải tiền cược thực tế. Công thức được chọn sau khi xem lịch sử.'),bar,out);
 const render=()=>{const base=hop4History(data,hop4Store(),range.value,day().slice(0,7),mode.value==='locked'),k=+kind.value,rr=hop4ComboStats(base,k);out.replaceChildren();if(!rr.length){out.append(E('p','Chưa có kỳ đủ dữ liệu trong khoảng này.'));return}
 const table=E('table');table.className='h4-combo-comparison';let hd=E('tr');for(const x of ['Loại','Ngày trúng','Bộ trúng'])hd.append(E('th',x));table.append(hd);for(const n of [2,3,4]){const t=hop4ComboTotal(base,n),tr=E('tr');if(n===k)tr.className='active';tr.append(E('td','X'+n),E('td',t.win+'/'+t.days),E('td',t.won+'/'+t.all));table.append(tr)}out.append(table,E('small','Chi tiết X'+k+' · theo ngày'));
 if(k===2){const all=base.reduce((n,r)=>n+r.all.length,0),won=base.reduce((n,r)=>n+r.won.length,0),net=base.reduce((n,r)=>n+r.net,0),paper=E('details');paper.append(E('summary','Số liệu mô phỏng X2 cũ'),E('small','100.000đ/bộ · hệ số 17 · Vốn giả lập '+fmt(all*H4_UNIT)+'đ · Nhận '+fmt(won*17*H4_UNIT)+'đ · Chênh lệch '+signed(net)+'đ · Không phải giao dịch thật.'));out.append(paper)}
 for(const r of rr.slice().reverse()){const item=E('details'),line=E('summary'),sub=E('div');item.className='u2472-h4-day';const st=E('strong',r.won.length+'/'+r.all.length+' bộ');st.className=r.won.length?'u247-good':'u247-bad';const left=E('span');left.append(E('strong',r.date.slice(8)+'/'+r.date.slice(5,7)+' · '+r.a.length+'s'),E('small',r.w.length?'Về '+r.w.join(' '):'Không về'));line.append(left,st);sub.append(chips(r.a,r.h,true,true),E('small',(r.locked?'Bản thử có giờ lưu':'Tính lại')+' · nguồn '+r.source),E('small','Bộ trúng: '+(r.won.map(v=>v.join('-')).join(' · ')||'—')),h4PairList(r,true));item.append(line,sub);out.append(item)}
 };range.onchange=mode.onchange=kind.onchange=render;render()}

function row(raw){if(!raw)return null;let saved=locks[raw.date],a=raw.z||[],b=partial[raw.date]||[];return {...raw,...saved,trial:{...raw.trial,...saved?.trial},trialBaseStl:saved?.trial?saved.lo?.[1]:raw.lo?.[1],z:a.length>=b.length?a:b}}
// Read-only bridge for the Capital combination viewer. A locked daily snapshot takes precedence.
window.royalHopWideForDate=date=>{
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;
 const saved=readStore().locked?.[date]?.trial?.hopWide;
 const raw=Array.isArray(saved)?saved:data.find(r=>r.date===date)?.trial?.hopWide;
 const numbers=uniq(raw);
 return numbers.length>=4?{date,numbers,locked:Array.isArray(saved)}:null;
};
// Shared Capital source bridge. Only exact-date predictions or genuine snapshots.
window.royalXiSourceForDate=(date,key)=>{
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;
 const r=data.find(v=>v.date===date),saved=readStore().locked?.[date];
 if(key==='h4-paper'){const snap=hop4Store()[date],locked=hop4Snap(date,snap),p=locked?snap:r?.hop4;const numbers=uniq(p?.a);return numbers.length?{date,numbers,locked}:null;}
 const extract=v=>{if(!v)return null;switch(key){
  case 'v7':return v.lo?.[2];case 'hop6':return v.trial?.hop6;case 'hop-wide':case 'hop-wide-x4':return v.trial?.hopWide;
  case 'stl-base':return v.lo?.[1];case 'stl-trial':return v.trial?.stl;
  case 'stl-union':return Array.isArray(v.lo?.[1])&&Array.isArray(v.trial?.stl)?[...v.lo[1],...v.trial.stl]:null;
  case 'v11':return v.trial?.v11;case 'top4':return v.trial?.top4;case 'five':return v.trial?.five;
  case 'vip5':return v.vip;case 'le8':return v.le;
  default:return null;
 }};
 const locked=extract(saved),raw=Array.isArray(locked)?locked:extract(r),numbers=uniq(raw);
 return numbers.length?{date,numbers,locked:Array.isArray(locked)}:null;
};
function isLocked(r,i){let s=locks[r.date];if(i===44)return !!(s?.stlDG2?.length===2&&auditPrelock(r.date,s));return !!(s&&(i>=20&&i<=23?s.trial?.hop6:i>=24&&i<=27?s.trial?.hopWide:i===33?s.lo?.[2]:i===34?s.lo?.[1]:((i>=36&&i<=38)||i===42)?s.vip:((i>=39&&i<=41)||i===43)?s.le:i>=7?s.trial:i===5||i===6?s.xi?.[i-4]:s.lo?.[Math.min(i,2)]))}
function stats(r,i){let a=numbers(r,i),k=kinds[i],f={};for(let n of r.z||[])f[n]=(f[n]||0)+1;let h=a.map(n=>f[n]||0),w=a.filter((n,j)=>h[j]);return {a,h,w,k,won:k?combo(w,k):[],all:k?combo(a,k):[],total:h.reduce((a,b)=>a+b,0)}}
// U24.78: separate replay from snapshots that carry a local pre-cutoff timestamp.
function auditPrelock(date,snap){const t=snap?.time;if(typeof t!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(t)||t.slice(0,10)!==date)return false;const hh=+t.slice(11,13),mm=+t.slice(14,16),ss=+t.slice(17,19);return hh<24&&mm<60&&ss<60&&hh*60+mm<18*60+14&&Number.isFinite(Date.parse(t))}
function auditTopRows(raw,snapshots,limit,lockedOnly=false){const list=raw.filter(r=>Array.isArray(r.z)&&r.z.length===27&&r.z.every(n=>/^\d{2}$/.test(n))).slice(-limit),ids=[0,44,1,2,3,4,33,20,21,22,23],verified=list.filter(r=>auditPrelock(r.date,snapshots[r.date])).length;
 const rows=ids.map(i=>{let days=0,w=0;for(const r of list){let q=r;if(lockedOnly){const snap=snapshots[r.date];if(!auditPrelock(r.date,snap))continue;q={...snap,z:r.z}}const a=numbers(q,i),expected=i===0?1:(i===1||i===44)?2:i>=20&&i<=23?6:4;if(a.length!==expected)continue;days++;const c=stats(q,i);w+=Number(c.k?c.won.length>0:c.w.length>0)}return {i,days,w}});return {total:list.length,verified,rows}}
function topAuditPanel(){const d=E('details'),bar=E('div'),period=E('select'),mode=E('select'),out=E('div');d.className='u2472-audit';d.append(E('summary','Kiểm định TOP LÔ · trúng thực tế'),bar,out);bar.className='u2472-audit-controls';for(const n of [7,15,30,60,90]){let o=E('option',n+' kỳ');o.value=String(n);period.append(o)}period.value='30';for(const [v,label] of [['raw','Hồi cứu từ dữ liệu'],['locked','Chỉ bản khóa có giờ']]){let o=E('option',label);o.value=v;mode.append(o)}mode.value='raw';period.setAttribute('aria-label','Khoảng kiểm định');mode.setAttribute('aria-label','Nguồn đối chiếu');bar.append(period,mode);
 const labels={0:'BTL riêng',1:'STL V7 cũ · ≥1 số',44:'STL ĐB + G2 · ≥1 số',2:'V7 · ≥1 số',3:'V7 · xiên 2',4:'V7 · xiên 3',33:'V7 · xiên 4',20:'HỢP 6 · ≥1 số',21:'HỢP 6 · xiên 2',22:'HỢP 6 · xiên 3',23:'HỢP 6 · xiên 4'};
 const paint=()=>{if(!d.open)return;let z=auditTopRows(data,locks,+period.value,mode.value==='locked');out.replaceChildren(E('small',z.verified+'/'+z.total+' kỳ có giờ khóa trước 18:14 VN (giờ lưu trên thiết bị)'));let t=E('table');let head=E('tr');for(const n of ['Phương án','Trúng/Tổng','Tỷ lệ'])head.append(E('th',n));t.append(head);for(const r of z.rows){let tr=E('tr');tr.append(E('td',labels[r.i]),E('td',r.w+'/'+r.days),E('td',r.days?(100*r.w/r.days).toFixed(1)+'%':'—'));t.append(tr)}out.append(t,E('small','Lô về ít nhất 1 số không đồng nghĩa trúng xiên hoặc có lãi. HỢP 6 là đối chứng thử nghiệm.'))};period.onchange=mode.onchange=paint;d.ontoggle=paint;return {d,paint}}
function describe(r,i){let c=stats(r,i),hit=c.k?c.won.length:c.w.length;return {c,hit,st:!c.a.length?'THIẾU NGUỒN':hit?'TRÚNG':r.z?.length===27?'TRƯỢT':'ĐANG CHỜ'}}
function copy(str){if(navigator.clipboard?.writeText)navigator.clipboard.writeText(str).catch(()=>prompt('COPY',str));else prompt('COPY',str)}
function txt(r,i){let c=stats(r,i);return c.k?c.all.map(x=>x.join('-')).join('\n'):c.a.join(' ')}
function chips(a,h=[],show=false,final=false){let g=E('div');g.className='u241-chips u243-chips';a.forEach((n,j)=>{let b=E('span',n+(show&&h[j]?'×'+h[j]:''));if(h[j])b.className='u241-hit';else if(final)b.className='u247-miss-num';g.append(b)});return g}
function moneyText(c,u){let cost=c.all.length*u,pay=c.won.length*u*rates[c.k];return 'Vốn '+fmt(cost)+' · Nhận '+fmt(pay)+' · Lãi/lỗ '+signed(pay-cost)+' VND'}
function freq(r,i,periods=[7,14,30,90]){let h=data.map(row).filter(x=>x.date<=r.date&&x.z?.length===27&&numbers(x,i).length);return periods.map(n=>{let t=h.slice(-n),w=t.filter(x=>numbers(x,i).filter(n=>x.z.includes(n)).length>=Math.max(1,kinds[i])).length;return n+' kỳ: '+(t.length?w+'/'+t.length+' ('+Math.round(100*w/t.length)+'%)':'—')}).join(' · ')}
function comboGrid(c){let g=E('div');g.className='u247-combos';for(let set of c.all){let won=set.every(n=>c.w.includes(n));let item=E('span',set.join('-'));if(won)item.className='u247-good';g.append(item)}return g}
function saveCanvas(canvas,filename){
 canvas.toBlob(blob=>{if(!blob)return alert('Không tạo được ảnh.');let url=URL.createObjectURL(blob),a=E('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)},'image/png');
}
function previewImage(canvas,filename,redraw=null){
 let {d,body}=dialog('XEM TRƯỚC ẢNH'),tools=E('div'),frame=E('div'),zoom=false;d.classList.add('u248-preview-dialog');tools.className='u248-preview-tools';frame.className='u248-preview-frame';
 canvas.setAttribute('aria-label','Ảnh xem trước');canvas.style.width='100%';canvas.style.maxWidth='none';canvas.style.display='block';
 let toggle=btn('Phóng to',()=>{zoom=!zoom;canvas.style.width=zoom?canvas.width+'px':'100%';toggle.textContent=zoom?'Vừa màn hình':'Phóng to'});
 if(redraw){let theme=E('select'),size=E('select');theme.setAttribute('aria-label','Màu ảnh');size.setAttribute('aria-label','Cỡ số');for(let [v,t] of [['dark','Royal tối'],['light','Nền sáng']]){let o=E('option',t);o.value=v;theme.append(o)}for(let [v,t] of [['1','Vừa'],['1.12','Số lớn']]){let o=E('option',t);o.value=v;size.append(o)}theme.value='dark';size.value='1';theme.onchange=size.onchange=()=>redraw(theme.value,+size.value);tools.append(theme,size)}tools.append(toggle,btn('Xuất PNG',()=>saveCanvas(canvas,filename)));frame.append(canvas);body.append(tools,E('small','Kiểm tra ảnh bên dưới trước khi tải. Phóng to để đọc rõ số.'),frame);
}
function pngTable(filename,title,sub,columns,rows,summaryRows=0){
 if(!rows.length)return alert('Không có dữ liệu để xuất ảnh.');
 if(rows.length-summaryRows>90)return alert('Chọn tối đa 90 kỳ mỗi ảnh để giảm dung lượng.');
 const width=columns.reduce((n,c)=>n+c[1],0)+40,rh=50,topY=137;let canvas=E('canvas');canvas.width=width;canvas.height=topY+rows.length*rh+22;let ctx=canvas.getContext('2d');if(!ctx)return alert('Thiết bị chưa hỗ trợ xuất ảnh.');
 function draw(theme='dark',scale=1){const dark=theme==='dark',base=dark?'#0d3027':'#fffdf8',accent=dark?'#f3d494':'#7a5415',normal=dark?'#f4e2b4':'#24352c';ctx.fillStyle=base;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.textBaseline='middle';ctx.font='bold 31px system-ui';ctx.fillStyle=accent;ctx.fillText(title,20,34,width-40);
 ctx.font='18px system-ui';ctx.fillStyle=dark?'#d3c39b':'#5d6d63';ctx.fillText(sub,20,73,width-40);
 let xs=[20];for(let c of columns.slice(0,-1))xs.push(xs.at(-1)+c[1]);
 ctx.fillStyle=dark?'#294b3d':'#e5eadc';ctx.fillRect(12,94,width-24,40);ctx.font='bold 21px system-ui';ctx.fillStyle=accent;columns.forEach((c,i)=>ctx.fillText(c[0],xs[i],114,c[1]-8));
 const color=t=>t.good===true?(dark?'#8af3ad':'#087b42'):t.good===false?(dark?'#ffb3ab':'#b62539'):normal;
 rows.forEach((r,j)=>{let y=topY+j*rh;ctx.fillStyle=dark?(j<summaryRows?'#28513d':j%2?'#153b30':'#10352c'):(j<summaryRows?'#d9e6d7':j%2?'#edf0eb':'#f6f7f1');ctx.fillRect(12,y,width-24,rh-2);
 r.forEach((v,i)=>{let t=typeof v==='string'?{text:v}:v,x=xs[i],w=columns[i][1]-8;
 if(t.segments){let size=(t.size||23)*scale;ctx.font='bold '+size+'px "Noto Sans", Arial, Roboto, sans-serif';let full=t.segments.reduce((n,v)=>n+ctx.measureText(v.text).width,0);if(full>w){size=Math.max(14,size*w/full);ctx.font='bold '+size+'px "Noto Sans", Arial, Roboto, sans-serif'}
  for(let part of t.segments){ctx.fillStyle=color(part);ctx.fillText(part.text,x,y+rh/2);x+=ctx.measureText(part.text).width}}
 else {ctx.fillStyle=color(t);ctx.font=(j<summaryRows?'bold ':'')+Math.round((t.size||22)*scale)+'px system-ui';ctx.fillText(String(t.text),x,y+rh/2,w)}
 })});
 }draw();previewImage(canvas,filename,draw);
}
function numCell(c,extra=''){return {segments:[...c.a.map((n,k)=>({text:n+(c.h[k]>1?'×'+c.h[k]:'')+(k===c.a.length-1?'':' '),good:c.h[k]>0?true:undefined})),...(extra?[{text:' '+extra}]:[])],size:24}}
function runStats(rr,i){let win=0,miss=0,maxWin=0,maxMiss=0,prev=null;for(let r of rr){let date=Date.parse(r.date);if(prev!==null&&Math.abs(date-prev)!==86400000){win=miss=0}prev=date;let matched=numbers(r,i).filter(n=>r.z?.includes(n)).length>=Math.max(1,kinds[i]);win=matched?win+1:0;miss=matched?0:miss+1;maxWin=Math.max(maxWin,win);maxMiss=Math.max(maxMiss,miss)}return {maxWin,maxMiss}}
function chooseCount(n,k){if(n<k)return 0;let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return Math.round(v)}
function comparisonStats(rr,i){return {...runStats(rr,i),...rr.reduce((s,r)=>{let c=stats(r,i),n=c.w.length;s.days++;s.win+=+(n>0);s.nhay+=c.total;s.d2+=+(n>=2);s.d3+=+(n>=3);s.w2+=chooseCount(n,2);s.w3+=chooseCount(n,3);s.b2+=chooseCount(c.a.length,2);s.b3+=chooseCount(c.a.length,3);return s},{days:0,win:0,nhay:0,d2:0,d3:0,w2:0,w3:0,b2:0,b3:0})}}
function exportPrediction(r){let v=stats(r,2),x2=stats(r,3),x3=stats(r,4),rows=[['TỨ THỦ V7',numCell(v)],...x2.all.map((a,i)=>['X2 · '+(i+1),{text:a.join('-'),size:28,good:a.every(n=>x2.w.includes(n))?true:undefined}]),...x3.all.map((a,i)=>['X3 · '+(i+1),{text:a.join('-'),size:28,good:a.every(n=>x3.w.includes(n))?true:undefined}])];pngTable('ROYAL_V7_'+r.date+'.png','ROYAL · TỨ THỦ V7',r.date+' · '+(isLocked(r,2)?'Đã khóa':'Dự đoán'),[['Mục',220],['Dàn số',440]],rows,1)}
function exportHop(r,i){
 let c=stats(r,i),v=stats(r,20),rows=[['HỢP 6',numCell(v)],...c.all.map((a,j)=>['X'+c.k+' · '+(j+1),{text:a.join('-'),size:27,good:a.every(n=>c.w.includes(n))?true:undefined}])];
 pngTable('ROYAL_HOP6_X'+c.k+'_'+r.date+'.png','ROYAL · HỢP 6 / X'+c.k,r.date+' · Đối chứng · '+(isLocked(r,20)?'Đã khóa':r.z?.length===27?describe(r,i).st:'Chưa khóa'),[['Mục',180],['Dàn số',460]],rows,1)
}
function hopCard(r,open){
 let c=stats(r,20),card=btn('',open);card.className='u2411-hop-card';card.setAttribute('aria-label','HỢP 6 đồng thuận - xem chi tiết');
 let head=E('div');head.className='u2411-hop-head';head.append(E('strong','♛ HỢP '+c.a.length+' ĐỒNG THUẬN'),E('small','THỬ NGHIỆM'));
 let balls=chips(c.a,c.h,true,r.z?.length===27);balls.classList.add('u2411-hop-balls');
 let bar=E('div');bar.className='u2411-hop-metrics';
 for(let j of [21,22,23]){let q=stats(r,j),v=E('span','X'+q.k+' · '+(r.z?.length?q.won.length+'/'+q.all.length:q.all.length)+' bộ');if(q.won.length)v.classList.add('u247-good');bar.append(v)}
 card.append(head,balls,bar,E('small',(isLocked(r,20)?'Đã khóa':r.z?.length?describe(r,20).st:'Chưa khóa')+' · Xem từng bộ ›'),E('small','Thử nghiệm · Không bảo đảm chứa đủ Tứ thủ V7'));return card
}
function hopDialog(initial=21,date=null){
 let {d,body}=dialog('♛ HỢP 6 ĐỒNG THUẬN'),tabs=E('div'),content=E('div'),topBox=E('div');d.classList.add('u2411-hop-dialog');tabs.className='u2411-hop-tabs';topBox.className='u2411-hero';body.append(topBox,tabs,content);
 let selected=initial,resolve=()=>row(date?data.find(x=>x.date===date):data.at(-1));
 function draw(){let r=resolve();if(!r)return;let c=stats(r,20);topBox.replaceChildren(E('small',r.date+' · '+(isLocked(r,20)?'Đã khóa':r.z?.length?describe(r,20).st:'Chưa khóa')+' · Đối chứng'),chips(c.a,c.h,true,r.z?.length===27),E('small','Đồng thuận V7, V11, TOP4 · xét 30 kỳ trước giờ quay'));
 tabs.replaceChildren();[21,22,23].forEach(j=>{let q=stats(r,j),b=btn('X'+q.k+' · '+q.all.length+' bộ',()=>{selected=j;draw()});b.className=j===selected?'u2411-active':'';tabs.append(b)});
 content.replaceChildren();detailsInto(content,r,selected);let bar=E('div');bar.className='u243-actions';bar.append(btn('Lịch sử X'+kinds[selected],()=>{d.close();history(selected)}),btn('So sánh V7',()=>{d.close();history('hop')}),btn('Xem ảnh',()=>exportHop(resolve(),selected)),btn('Ghép xiên',()=>{d.close();builder('HỢP 6',kinds[selected])}));content.append(bar);
 }
 hopRefresh=draw;d.onclose=()=>{hopRefresh=null;d.remove()};draw()
}
// Portrait export: large number tiles, wrap long dàn, show outcome instead of provenance.
function portraitHistory(rr,i){
 if(!rr.length)return alert('Không có dữ liệu để xuất ảnh.');
 if(rr.length>90)return alert('Chọn tối đa 90 kỳ mỗi ảnh để giảm dung lượng.');
 let entries=rr.map(r=>({r,...describe(r,i)})),rowCols=n=>n>6?Math.ceil(n/2):Math.max(1,n),cols=Math.max(2,...entries.map(x=>rowCols(x.c.a.length))),chipW=44,chipH=30,gap=4,
 dateW=69,numW=cols*chipW+(cols-1)*gap,resultW=134,width=Math.max(390,83+numW+resultW+24),
 startY=139,rowHeights=entries.map(x=>Math.max(43,Math.ceil(x.c.a.length/rowCols(x.c.a.length))*(chipH+3)+5));
 let canvas=E('canvas');canvas.width=width;canvas.height=startY+rowHeights.reduce((a,b)=>a+b,0)+39;let ctx=canvas.getContext('2d');if(!ctx)return alert('Thiết bị chưa hỗ trợ xuất ảnh.');
 function draw(theme='dark',scale=1){let dark=theme==='dark';const colors=dark?{base:'#0b2b23',gold:'#efd08b',muted:'#c7b995',text:'#f6e7c4',green:'#97f0b6',greenFill:'#235e40',red:'#ffb4aa'}:{base:'#fffdf8',gold:'#77531d',muted:'#596b60',text:'#24352c',green:'#107b47',greenFill:'#d3ebdc',red:'#b62539'};
 function rect(x,y,w,h,r,fill,stroke=null){ctx.fillStyle=fill;if(ctx.roundRect){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.2;ctx.stroke()}}else{ctx.fillRect(x,y,w,h);if(stroke&&ctx.strokeRect){ctx.strokeStyle=stroke;ctx.strokeRect(x,y,w,h)}}}
 function text(t,x,y,size,fill=colors.text,bold=false,align='left',max=undefined){ctx.font=(bold?'bold ':'')+Math.round(size*scale)+'px "Noto Sans", Arial, Roboto, sans-serif';ctx.fillStyle=fill;ctx.textAlign=align;ctx.textBaseline='middle';if(max!==undefined)ctx.fillText(String(t),x,y,max);else ctx.fillText(String(t),x,y)}
 rect(0,0,width,canvas.height,0,colors.base);rect(8,8,width-16,49,8,dark?'#163e30':'#e7ebdd','#947546');
 text('ROYAL · '+names[i].toUpperCase(),17,24,22,colors.gold,true,'left',width-34);
 text(rr.at(-1).date+' đến '+rr[0].date,17,43,13,colors.muted,false,'left',width-34);
 let sum=entries.reduce((a,{c,hit})=>{if(!c.a.length)return a;a.days++;a.win+=+(hit>0);a.nhay+=c.total;a.w+=c.won.length;a.b+=c.all.length;a.two+=+(c.w.length>=2);return a},{days:0,win:0,nhay:0,w:0,b:0,two:0});
 let summary=[['NGÀY TRÚNG',sum.win+'/'+sum.days],kinds[i]?['BỘ TRÚNG',sum.w+'/'+sum.b]:['TỔNG NHÁY',String(sum.nhay)],kinds[i]?['TỶ LỆ',Math.round(sum.win/sum.days*100)+'%']:['NGÀY ≥2 SỐ',sum.two+'/'+sum.days]];
 let cardW=(width-20-12)/3;
 for(let j=0;j<3;j++){let x=10+j*(cardW+6);rect(x,64,cardW,43,6,dark?'#1b4936':'#e6ecd9','#826a3f');text(summary[j][0],x+cardW/2,76,11,colors.muted,true,'center',cardW-6);text(summary[j][1],x+cardW/2,94,19,j===0?colors.green:colors.gold,true,'center',cardW-6)}
 let dateX=15,numX=83,resultX=width-13-resultW;
 rect(8,114,width-16,20,4,dark?'#24493a':'#e2eadb');text('NGÀY',dateX,124,11,colors.gold,true);text('DÀN SỐ',numX,124,11,colors.gold,true);text('KẾT QUẢ',resultX+resultW/2,124,11,colors.gold,true,'center',resultW);
 let y=startY;
 for(let j=0;j<entries.length;j++){let {r,c,hit}=entries[j],h=rowHeights[j],locked=isLocked(r,i);rect(8,y,width-16,h-2,5,dark?(j%2?'#10382e':'#153d32'):(j%2?'#edf0eb':'#f6f7f1'));text(r.date.slice(8)+'/'+r.date.slice(5,7),dateX,y+h/2-(locked?6:0),17,colors.gold,true,'left',dateW-5);if(locked)text('Đã khóa',dateX,y+h/2+10,10,colors.muted,false,'left',dateW-5);
 let per=rowCols(c.a.length),lines=Math.ceil(c.a.length/per),chipTop=y+(h-(lines*chipH+(lines-1)*3))/2;
 c.a.forEach((n,k)=>{let x=numX+(k%per)*(chipW+gap),cy=chipTop+Math.floor(k/per)*(chipH+3),count=c.h[k];rect(x,cy,chipW,chipH,5,count?colors.greenFill:dark?'#102e26':'#fffdf8',count?'#66c88c':'#776741');text(n,x+chipW/2-3,cy+chipH/2,21,count?colors.green:colors.text,true,'center',chipW-8);if(count>1)text(String(count),x+chipW-2,cy+5,9,dark?'#ff8b9b':'#ba1533',true,'right',12)});
 let ok=hit>0,mark=ok?'TRÚNG':'TRƯỢT',col=ok?colors.green:colors.red; text(mark,resultX+resultW/2,y+h/2-8,15,col,true,'center',resultW-5);
 let primary=c.k?c.won.length+'/'+c.all.length+' bộ · '+c.total+' nháy':c.w.length+'/'+c.a.length+' số · '+c.total+' nháy';
 text(primary,resultX+resultW/2,y+h/2+9,12,col,false,'center',resultW-5);
 y+=h}
 text('Xanh: số về · Đã khóa: lưu trước giờ quay',13,y+11,11,colors.muted,false,'left',width-26);
 text('Kỳ chưa khóa: thống kê theo công thức.',13,y+25,11,colors.muted,false,'left',width-26);
 }draw();previewImage(canvas,'ROYAL_LICH_SU_'+rr[0].date+'.png',draw)
}
function historyImage(rr,i){
 if(i>=0){portraitHistory(rr,i);return}
 const short=r=>r.date.slice(8)+'/'+r.date.slice(5,7),range=rr.at(-1)?.date+' → '+rr[0]?.date;
 if(i===-3){
  let ss=[2,20].map(j=>comparisonStats(rr,j));
  let rows=rr.map(r=>[short(r),numCell(stats(r,2),isLocked(r,2)?'★':''),numCell(stats(r,20),isLocked(r,20)?'★':''),{text:stats(r,3).won.length+'/'+stats(r,21).won.length,good:stats(r,21).won.length>0},{text:stats(r,4).won.length+'/'+stats(r,22).won.length,good:stats(r,22).won.length>0}]);
  let totals=[['Ngày về',...ss.map(v=>v.win+'/'+v.days),'—','—'],['Nháy',...ss.map(v=>String(v.nhay)),ss.map(v=>v.w2).join('/'),ss.map(v=>v.w3).join('/')]];
  pngTable('ROYAL_HOP6_V7_'+rr[0]?.date+'.png','ROYAL · V7 / HỢP 6',range+' · Xanh: số về · ★: kỳ đã khóa',[['Ngày',90],['V7',184],['HỢP 6',260],['X2 V7/H6',132],['X3 V7/H6',132]],[...totals,...rows],totals.length);return
 }
 if(i===-2){
  let ss=compareIds.map(j=>comparisonStats(rr,j));
  let headers=[['Chỉ tiêu',118],...compareLabels.map(n=>[n,190])];
  let totals=[['Ngày về',...ss.map(v=>v.win+'/'+v.days+' ngày')],['Nháy',...ss.map(v=>String(v.nhay))],['Ngày X2',...ss.map(v=>v.d2+'/'+v.days)],['Ngày X3',...ss.map(v=>v.d3+'/'+v.days)]];
  let rows=rr.map(r=>[short(r),...compareIds.map(j=>numCell(stats(r,j),isLocked(r,j)?'★':''))]);
  pngTable('ROYAL_TONG_HOP_STL_V7_'+rr[0]?.date+'.png','ROYAL · TỔNG HỢP STL / V7',range+' · Xanh: số về · ★: kỳ đã khóa',headers,[...totals,...rows],totals.length);return
 }
 let mark=(r,j)=>{let {c,hit}=describe(r,j);return c.k?{text:c.won.length+'/'+c.all.length,good:hit>0}:numCell(c)};
 let columns=i<0?[['Ngày',86],['BTL',86],['STL ĐB+G2',142],['V7',230],['X2',82],['X3',82],['KQ',94]]:[['Ngày',90],['Dàn số',365],['Kết quả',142],['Trạng thái',125]];
 let sums=i<0?['Ngày về',...main.map(j=>{let list=rr.filter(r=>numbers(r,j).length),v=list.filter(r=>describe(r,j).hit>0).length;return v+'/'+list.length}),'—']:['Tổng',rr.filter(r=>describe(r,i).hit>0).length+'/'+rr.length+' ngày',kinds[i]?rr.reduce((s,r)=>s+stats(r,i).won.length,0)+' bộ':rr.reduce((s,r)=>s+stats(r,i).total,0)+' nháy','—'];
 let rows=rr.map(r=>{if(i<0)return [short(r)+(isLocked(r,2)?'★':''),...main.map(j=>mark(r,j)),{text:describe(r,2).st,good:describe(r,2).hit>0}];let {c}=describe(r,i);return [short(r),numCell(c),{text:c.k?c.won.length+'/'+c.all.length+' bộ':c.w.length+'/'+c.a.length+' số · '+c.total+' nháy',good:c.k?c.won.length>0:c.total>0},isLocked(r,i)?'★ Đã khóa':r.z?.length?describe(r,i).st:'Chưa khóa']});
 pngTable('ROYAL_LICH_SU_'+rr[0]?.date+'.png','ROYAL · '+(i<0?'LỊCH SỬ TOP LÔ':names[i]),range+' · Xanh: số về'+(i<0?' · ★: kỳ đã khóa':''),columns,[sums,...rows],1);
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
 if(frequency){box.append(E('small',freq(r,i)));if(i===2||i===3||i===4)box.append(btn('Xem ảnh V7',()=>exportPrediction(r)))}
}
function chooseTop(){return row(data.at(-1))}
function renderTop(){
 let r=chooseTop();topGrid.replaceChildren();topDetail.replaceChildren();references.replaceChildren();hopBox.replaceChildren();
 if(!r){mainStatus.textContent=loadStatus;return}
 mainStatus.textContent=r.date+' · '+(hop4Snap(r.date,hop4Store()[r.date])?'Đã lưu bản thử':'Chưa lưu bản thử')+(data.find(x=>x.date===r.date)?.z?.length===27?' · Đã có kết quả':r.z?.length?' · LIVE tạm '+r.z.length+'/27':' · Dự đoán');
 for(const count of [1,2,4])topGrid.append(hop4LotoCard(r,count));
 const locked=hop4Snap(r.date,hop4Store()[r.date]);saveTTL.hidden=locked||r.date!==day()||!!r.z?.length||!r.hop4?.a?.length;
 const oldSTL=document.querySelector('.royal-stl-inline');if(oldSTL)oldSTL.hidden=true;
 if(topOpen>=0){detailsInto(topDetail,r,topOpen);topDetail.append(btn('Thu gọn',()=>{topOpen=-1;renderTop()}))}
 // V7 and V7-derived HỢP 6 are kept in the comparison dialog, not on the main view.
 for(let [label,nums] of [['LÊ8',r.le],['VIP5',r.vip]])if(nums?.length){let line=E('div'),list=E('span',nums.join(' '));line.append(E('small',label),list,btn('Copy',()=>copy(nums.join(' '))));references.append(line)}
}
function headLiveCard(date,liveDB){
 const hd=E('div');hd.className='u2472-h4 royal-head-live100';const out=window.royalHeadLiveScore?.(date,liveDB);
 const done=out?.tiers.filter(t=>t.win!==null)||[],wins=done.filter(t=>t.win).length;
 const title=E('div');title.className='royal-head-live-title';
 title.append(E('strong','ĐỀ ĐẦU · '+(out?.actual??'—')),E('small',done.length?wins+'/'+done.length+' WIN':out?.available?'Chờ ĐB':'Chờ dàn'));hd.append(title);
 const grid=E('div');grid.className='royal-head-live-tiers';
 for(const n of [56,32,20,10,5,1]){
   const t=out?.tiers.find(x=>x.size===n),cell=E('div'),state=!t?.nums.length?'—':t.win===null?'Chờ KQ':t.win?'WIN':'MISS';
   cell.className='royal-head-live-tier '+(t?.win===true?'head-win':t?.win===false?'head-miss':'head-wait');
   cell.append(E('strong',n+'S'),E('small',state));grid.append(cell);
 }
 hd.append(grid);
 if(out?.available){const note=E('small',out.locked?'Đã khóa cục bộ':out.actual!==null?'Hồi cứu · chưa khóa':'Chưa khóa');note.className='royal-head-live-note';hd.append(note)}
 return hd;
}
window.royalRefreshHomePicks=()=>{
 const host=document.getElementById('royal-picks98');if(!host)return;
 if(!panel.isConnected)queueMicrotask(mount);
 const r=row(data.find(x=>x.date===host.dataset.date)),saved=hop4Store();
 const counts=[1,2,4],groups=counts.map(n=>r?hop4Loto(r,saved,n)?.a||[]:[]);
 const key=JSON.stringify(groups);if(host.dataset.key===key)return;
 host.dataset.key=key;host.replaceChildren();
 counts.forEach((n,i)=>{
  const b=btn('',()=>hop4LotoDialog(n)),name=['BTL','STL','Tứ thủ lô'][i];
  b.type='button';b.append(E('span',name));const line=E('div');
  if(groups[i].length===n)groups[i].forEach(v=>line.append(E('b',v)));
  else line.append(E('small','Chờ số'));
  b.append(line);b.title='Xem lịch sử '+name;host.append(b)
 })
};

let scoreDay='',scoreAutoDay='';
function scoreClock(){
 const d=day();if(scoreDay!==d){scoreDay=d;panel.open=false}
 const n=row(data.find(x=>x.date===d))?.z?.length||0;
 const due=Date.now()>=Date.parse(d+'T18:15:00+07:00');
 const title='ROYAL LIVE SCORE · '+n+'/27'+(!due?' · 20:15 JP':'');
 if(scoreTitle.textContent!==title)scoreTitle.textContent=title;
 if(due&&scoreAutoDay!==d&&panel.isConnected&&!panel.closest('[hidden]')&&!document.hidden){scoreAutoDay=d;panel.open=true}
}
function renderLive(){
window.royalRefreshHomePicks?.();scoreClock();
 let r=row(data.find(r=>r.date===day()));grid.replaceChildren();detail.replaceChildren();hopLive.replaceChildren();
 if(!r){status.textContent='Chưa có dàn hôm nay · '+loadStatus;liveSource.textContent='';footer.textContent='';hopLive.append(headLiveCard(day(),liveMeta[day()]?.slots?.[0]?.[0]));return}
 status.textContent=r.date+' · '+(r.z?.length||0)+'/27 · '+(hop4Snap(r.date,hop4Store()[r.date])?'Đã lưu bản thử':'Chưa lưu bản thử');
 const meta=liveMeta[r.date];liveSource.textContent=r.z?.length===27&&(data.find(x=>x.date===r.date)?.z?.length===27)?'Nguồn: '+(window.royalResultEvidence?.(typeof rows!=='undefined'?rows.find(x=>x[0]===r.date):null)||'MASTER · 27 giải'):meta?'Nguồn: '+meta.source+' · '+new Date(meta.at).toLocaleTimeString('vi-VN',{timeZone:'Asia/Tokyo',hour12:false})+' JP · '+(r.z?.length===27?'Đủ 27 giải (chờ MASTER)':'Tạm tính'):'Chưa có kết quả LIVE';
 const hitNums=new Set();let hits=0;for(const count of [1,2,4]){const q=hop4Loto(r,hop4Store(),count);if(q?.w.length){hits++;q.w.forEach(n=>hitNums.add(n))}grid.append(hop4LotoCard(r,count,true))}
 const ready=data.find(x=>x.date===r.date)?.z?.length===27,has=!!r.z?.length;
 footer.textContent=has?(ready?'':'LIVE tạm · ')+hits+'/3 mục trúng · '+(r.z||[]).filter(n=>hitNums.has(n)).length+' nháy riêng':'Chưa có kết quả · Chờ đối chiếu';
 hopLive.append(headLiveCard(r.date,meta?.slots?.[0]?.[0]));const saved=hop4Store()[r.date],p=hop4Snap(r.date,saved)?saved:r.hop4;if(p?.a?.length){const c=hop4Score(p.a,r.z||[]),box=E('div'),stats=[2,3,4].map(k=>'X'+k+': '+(has?combo(c.w,k).length:'—')+'/'+combo(p.a,k).length).join(' · ');box.className='u2472-h4';box.append(E('strong','Kiểm định tổ hợp'),E('small',(ready?'Đã đối chiếu':has?'LIVE tạm':'Chờ kết quả')+' · '+stats),btn('Kiểm định X2–X4',hop4Dialog));hopLive.append(box)}
}
function paint(){renderTop();renderLive();hopRefresh?.();audit.paint();paintSouthCard()}
function mount(){const slot=document.querySelector('.capital .h4-ledger-slot');if(slot&&!slot.contains(h4CapitalEntry))slot.append(h4CapitalEntry);let home=document.querySelector('.royalhome');if(home&&!home.contains(panel))home.append(panel);let target=document.querySelector('#panel-loto');if(target){if(target.firstElementChild!==top)target.prepend(top);if(top.nextElementSibling!==southEntry)top.after(southEntry);let audit=target.querySelector('.royal-lo-audit');if(audit)audit.remove()}}
function lock(){
 let r=chooseTop(),t=new Date(Date.now()+25200000).toISOString(),old=readStore();locks=old.locked||{};
 if(!r||r.date!==day()||locks[r.date]||r.z?.length||partial[r.date]?.length||t.slice(11,16)>='18:14')return alert('Không thể khóa kỳ này hoặc dàn đã khóa.');
 let snap={...(r.stlDG2?.length===2?{stlDG2:r.stlDG2.slice()}:{}),lo:r.lo,xi:r.xi,compare:r.compare,vip:r.vip,le:r.le,trial:r.trial,time:t};locks={...locks,[r.date]:snap};
 try{localStorage.setItem(STORAGE,JSON.stringify({...old,locked:locks}))}catch{locks=old.locked||{};return alert('Không lưu được bản khóa.')}
 paint();
}
function dialog(title){let d=E('dialog'),bar=E('div'),body=E('div'),close=btn('Đóng',()=>d.close());d.className='u241-dialog u243-dialog';d.setAttribute('aria-label',title);bar.className='u243-actions u247-dialogbar';body.className='u2415-dialog-body';close.className='u2415-close';close.setAttribute('aria-label','Đóng cửa sổ');bar.append(E('h3',title),close);d.append(bar,body);d.onclose=()=>d.remove();document.body.append(d);d.showModal();return {d,body}}
function history(initial='all'){
 let {body}=dialog('LỊCH SỬ · TỨ THỦ & XIÊN'),bar=E('div'),out=E('div'),from=E('input'),to=E('input'),sel=E('select'),stake=E('input'),periods=E('div'),sbox=E('div');bar.className='u247-filters';periods.className='u243-actions';sbox.className='u247-stake';
 from.type=to.type='date';from.value=day().slice(0,7)+'-01';to.value=day();stake.type='number';stake.min='1';stake.step='1';stake.setAttribute('aria-label','VND mỗi bộ');
 let all=E('option','Tổng hợp TOP LÔ');all.value='all';sel.append(all);let mix=E('option','Tổng hợp STL / V7');mix.value='compare';sel.append(mix);let h6=E('option','So sánh HỢP 6 / V7');h6.value='hop';sel.append(h6);
 let groups=[['TOP LÔ',[0,44,2,3,4,33,1]],['HỢP 6 · thử nghiệm',[20,21,22,23]],['HỢP rộng · đối chứng',[24,25,26,27]],['STL thử / hợp',[9,10,17,18,19,34,35]],['V11',[7,28,29]],['TOP4',[8,30,31,11,12,13,14]],['HỢP 5',[15,16,32]],['VIP5',[42,36,37,38]],['LÊ8',[43,39,40,41]],['Dàn xiên cũ',[5,6]]];
 for(let [label,ids] of groups){let group=E('optgroup');group.label=label;for(let i of ids){let o=E('option',names[i]);o.value=String(i);group.append(o)}sel.append(group)}
 sel.value=String(initial);stake.value=String(stakeFor(Number(initial)));
 for(let n of [7,14,30,90])periods.append(btn(n+' kỳ',()=>{let a=data.map(row).filter(r=>r.z?.length===27);if(a.length){from.value=a.slice(-n)[0].date;to.value=a.at(-1).date;render()}}));
 periods.append(btn('Tháng này',()=>{from.value=day().slice(0,7)+'-01';to.value=day();render()}));
 const short={0:'BTL',1:'STL V7 cũ',44:'STL ĐB + G2',2:'Tứ thủ',3:'X2',4:'X3',33:'X4',20:'Dàn số',21:'X2',22:'X3',23:'X4',24:'Dàn số',25:'X2',26:'X3',27:'X4',9:'BTL thử',10:'STL thử',17:'Dàn hợp',18:'Hợp X2',19:'Hợp X3',34:'Gốc X2',35:'Thử X2',7:'X2',28:'X3',29:'X4',8:'X2',30:'X3',31:'X4',11:'TOP1',12:'TOP2',13:'TOP3',14:'TOP4',15:'X2',16:'X3',32:'X4',42:'Dàn số',36:'X2',37:'X3',38:'X4',43:'Dàn số',39:'X2',40:'X3',41:'X4',5:'X3 cũ',6:'X4 cũ'};
 const groupLabels=['TOP LÔ','HỢP 6','HỢP RỘNG','STL thử / hợp','V11','TOP4','HỢP 5','VIP5','LÊ8','Dàn xiên cũ'];
 const picker=window.royalGroupedPicker?.(sel,[['Tổng hợp',[['all','TOP LÔ'],['compare','STL / V7'],['hop','Hợp 6 / V7']]],...groups.map(([,ids],j)=>[groupLabels[j],ids.map(i=>[String(i),short[i]||names[i]])])]);
 sbox.append(E('small','VND/bộ (mô phỏng)'),stake);bar.append(from,to,sel);if(picker)bar.append(picker);bar.append(sbox);body.append(bar,periods,out);
 let tally=(rr,i)=>rr.reduce((a,r)=>{let {c,hit}=describe(r,i);if(!c.a.length)return a;a.days++;a.win+=+(hit>0);a.nhay+=c.total;a.b+=c.all.length;a.w+=c.won.length;return a},{days:0,win:0,nhay:0,b:0,w:0});
 const cell=(r,i)=>{let {c,hit}=describe(r,i),el=E('div');el.className='u247-hcell';if(c.k){el.append(E('span',c.won.length+'/'+c.all.length+' bộ'));el.classList.add(hit?'u247-good':'u247-bad')}else{el.append(chips(c.a,c.h,false,true));el.append(E('small',c.total+'N'))}return el};
 function render(){
  let u=Math.max(1,Math.min(1e8,Math.trunc(Number(stake.value)||1000))),i=sel.value==='all'?-1:sel.value==='compare'?-2:sel.value==='hop'?-3:Number(sel.value);sbox.style.display=i>=0&&kinds[i]?'flex':'none';out.replaceChildren();
  let rr=data.map(row).filter(r=>r.z?.length===27&&r.date>=from.value&&r.date<=to.value&&(i===-3?numbers(r,20).length>0:i===-2?compareIds.every(j=>numbers(r,j).length):i<0||numbers(r,i).length)).reverse();
  if(!rr.length){out.append(E('p','Không có kỳ đã hoàn tất trong khoảng này.'));return}
  out.append(btn('Xem ảnh lịch sử',()=>historyImage(rr,i)));
  if(i===-3){
   let ss=[2,20].map(j=>comparisonStats(rr,j)),hs=E('div');hs.className='u2411-compare-summary';for(let j=0;j<2;j++){let c=ss[j],v=E('div');v.append(E('strong',j?'HỢP 6':'V7'),E('small','Ngày về '+c.win+'/'+c.days+' · '+c.nhay+' nháy'),E('small','Thông '+c.maxWin+' · Trượt '+c.maxMiss+' dài nhất'),E('small','X2 '+c.d2+'/'+c.days+' ngày · '+c.w2+'/'+c.b2+' bộ'),E('small','X3 '+c.d3+'/'+c.days+' ngày · '+c.w3+'/'+c.b3+' bộ'));hs.append(v)}out.append(hs);
   let hdr=E('div');hdr.className='u2411-compare-grid u248-mix-head';for(let n of ['Ngày','V7','HỢP 6','X2 V7/H6','X3 V7/H6'])hdr.append(E('span',n));out.append(hdr);
   for(let r of rr){let sec=E('details'),sum=E('summary'),expand=E('div');sec.className='u247-hrow';sum.className='u2411-compare-grid';sum.append(E('strong',r.date.slice(8)+'/'+r.date.slice(5,7)));for(let j of [2,20]){let v=cell(r,j);v.append(E('small',isLocked(r,j)?'★':''));sum.append(v)}for(let [a,b] of [[3,21],[4,22]]){let q=E('span',stats(r,a).won.length+'/'+stats(r,b).won.length);if(stats(r,b).won.length)q.className='u247-good';sum.append(q)}sec.append(sum,expand);sec.ontoggle=()=>{if(sec.open&&!expand.childNodes.length)for(let j of [2,20,21,22,23]){let part=E('div');part.className='u247-expanded';detailsInto(part,r,j,{frequency:false});expand.append(part)}};out.append(sec)}
   out.append(E('small','HỢP 6 thử nghiệm độc lập · ★: kỳ đã khóa.'));
  }else if(i===-2){
   let ss=compareIds.map(j=>comparisonStats(rr,j)),header=E('div');header.className='u248-mix-grid u248-mix-head';for(let n of ['Chỉ tiêu',...compareLabels])header.append(E('span',n));out.append(header);
   const metrics=[['Ngày về',s=>s.win+'/'+s.days],['Nháy',s=>String(s.nhay)],['Thông dài nhất',s=>String(s.maxWin)],['Trượt dài nhất',s=>String(s.maxMiss)],['Ngày X2',s=>s.d2+'/'+s.days],['Ngày X3',s=>s.d3+'/'+s.days],['Bộ X2',s=>s.w2+'/'+s.b2],['Bộ X3',s=>s.b3?s.w3+'/'+s.b3:'—']];
   for(let [label,fn] of metrics){let line=E('div');line.className='u248-mix-grid u248-mix-stat';line.append(E('span',label),...ss.map(s=>E('strong',fn(s))));out.append(line)}
   let hdr=E('div');hdr.className='u248-mix-grid u248-mix-head';for(let n of ['Ngày',...compareLabels])hdr.append(E('span',n));out.append(hdr);
   for(let r of rr){let sec=E('details'),sum=E('summary'),expand=E('div');sec.className='u247-hrow';sum.className='u248-mix-grid';sum.append(E('strong',r.date.slice(8)+'/'+r.date.slice(5,7)));for(let j of compareIds){let v=cell(r,j);v.append(E('small',isLocked(r,j)?'★':''));sum.append(v)}sec.append(sum,expand);sec.ontoggle=()=>{if(sec.open&&!expand.childNodes.length)for(let j of compareIds){let part=E('div');part.className='u247-expanded';detailsInto(part,r,j,{frequency:false});expand.append(part)}};out.append(sec)}
   out.append(E('small','★: kỳ đã khóa. STL HỢP chỉ là đối chứng, không thay V7.'));
  }else if(i<0){let statsBox=E('div');statsBox.className='u247-summary';for(let j of main){let s=tally(rr,j);let el=E('div');el.append(E('small',j===3?'X2 V7':j===4?'X3 V7':names[j]),E('strong',s.win+'/'+s.days),E('small',kinds[j]?s.w+' bộ':s.nhay+'N'));statsBox.append(el)}out.append(statsBox);
   let hdr=E('div');hdr.className='u247-hhead u247-hgrid';for(let n of ['Ngày','BTL','STL ĐB+G2','V7','X2 / X3'])hdr.append(E('span',n));out.append(hdr);
   for(let r of rr){let sec=E('details'),summary=E('summary'),date=E('div'),xi=E('div');sec.className='u247-hrow';summary.className='u247-hgrid';date.append(E('strong',r.date.slice(8)+'/'+r.date.slice(5,7)),E('small',isLocked(r,2)?'★ Đã lưu':describe(r,2).st+' · tính lại'));xi.append(cell(r,3),cell(r,4));summary.append(date,cell(r,0),cell(r,44),cell(r,2),xi);sec.append(summary);
    // Render expensive expanded rows only when requested.
    let expand=E('div');sec.append(expand);sec.ontoggle=()=>{if(sec.open&&!expand.childNodes.length){for(let j of main){let wrap=E('div');wrap.className='u247-expanded';detailsInto(wrap,r,j,{frequency:false});expand.append(wrap)}}};out.append(sec)}
  }else{let s=tally(rr,i);let streak=runStats(rr,i);out.append(E('p',s.win+'/'+s.days+' ngày trúng · '+s.nhay+' nháy'),E('small','Chuỗi trúng dài nhất '+streak.maxWin+' · Chuỗi trượt dài nhất '+streak.maxMiss));
   if(kinds[i]){let cost=s.b*u,pay=s.w*u*rates[kinds[i]];out.append(E('p',s.w+'/'+s.b+' bộ · Vốn '+fmt(cost)+' · Nhận '+fmt(pay)+' · Lãi/lỗ '+signed(pay-cost)+' VND'))}
   for(let r of rr){let {c,hit,st}=describe(r,i),sec=E('details'),sum=E('summary'),date=E('span',r.date.slice(8)+'/'+r.date.slice(5,7)),meta=E('span',st+' · '+(c.k?c.won.length+'/'+c.all.length+' bộ':c.w.length+'/'+c.a.length+' số · '+c.total+' nháy')),line=E('div');sec.className='u247-hrow';sum.className='u247-singlehead';meta.className=hit?'u247-good':'u247-bad';line.append(chips(c.a,c.h,true,true));if(isLocked(r,i))line.append(E('small','★ Đã khóa'));sum.append(date,line,meta);sec.append(sum);let detail=E('div');sec.append(detail);sec.ontoggle=()=>{if(sec.open&&!detail.childNodes.length)detailsInto(detail,r,i,{frequency:false,unit:kinds[i]?u:null})};out.append(sec)}
  }
  out.append(E('small','★: bản khóa cục bộ. STL ĐB+G2 dùng MASTER, chỉ có ★ nếu đã lưu riêng cặp STL mới trước giờ khóa. Tiền chỉ là mô phỏng.'));
 }
 from.onchange=to.onchange=stake.onchange=render;sel.onchange=()=>{picker?.royalSync();stake.value=String(stakeFor(Number(sel.value)));render()};render();
}
function builder(initial='V7',initialK=2){
 let {body}=dialog('CÔNG CỤ GHÉP XIÊN'),source=E('select'),input=E('textarea'),k=E('select'),out=E('div'),r=chooseTop();input.rows=2;input.placeholder='Nhập số 2 chữ số, cách bằng dấu cách';
 let sources=[['V7',r?.lo?.[2]],['HỢP 6',r?.trial?.hop6],['HỢP rộng',r?.trial?.hopWide],['V11',r?.trial?.v11],['TOP4 thử',r?.trial?.top4],['5 số thử',r?.trial?.five],['STL gốc',r?.lo?.[1]],['STL thử',r?.trial?.stl],['STL HỢP',stlUnion(r)],['VIP5',r?.vip],['LÊ8',r?.le],['Tự nhập',null]];
 let pa=window.royalPAPicks;if(r?.date===window.royalPAPickDate&&Array.isArray(pa)&&pa.every(Array.isArray)&&pa.length>=2)sources.push(['PA30',pa[0]],['PA365',pa[1]],['Gộp PA',uniq(pa.flat())],['Đồng thuận PA',pa[0].filter(n=>pa[1].includes(n))]);
 for(let [name,a] of sources){let o=E('option',name);o.value=name;if(name!=='Tự nhập'&&!a?.length)o.disabled=true;source.append(o)}
 for(let v of [2,3,4]){let o=E('option','X'+v);o.value=String(v);k.append(o)}
 source.value=initial;k.value=String(initialK);
 const basic=[['V7','V7'],['HỢP 6','HỢP 6'],['HỢP rộng','HỢP RỘNG'],['V11','V11'],['TOP4 thử','TOP4'],['5 số thử','HỢP 5'],['VIP5','VIP5'],['LÊ8','LÊ8'],['Tự nhập','Nhập tay']];
 const sourceGroups=[...basic.slice(0,3).map(([v,t])=>[t,[[v,t]]]),['STL', [['STL gốc','Gốc'],['STL thử','Thử'],['STL HỢP','Hợp']]],...basic.slice(3).map(([v,t])=>[t,[[v,t]]]),['PA30 / PA365',[['PA30','PA30'],['PA365','PA365'],['Gộp PA','Gộp PA'],['Đồng thuận PA','Đồng thuận']]]].filter(([,items])=>items.some(([v])=>sources.some(([n])=>n===v)));
 const sourcePicker=window.royalGroupedPicker?.(source,sourceGroups),kindPicker=window.royalGroupedPicker?.(k,[['Loại xiên',[[2,'X2'],[3,'X3'],[4,'X4']]]],{compact:true});
 body.append(source,k);if(sourcePicker)body.append(sourcePicker);if(kindPicker)body.append(kindPicker);body.append(input,out);
 source.onchange=()=>{sourcePicker?.royalSync();input.value=sources.find(s=>s[0]===source.value)?.[1]?.join(' ')||'';paintTool()};input.oninput=()=>{source.value='Tự nhập';sourcePicker?.royalSync();paintTool()};k.onchange=()=>{kindPicker?.royalSync();paintTool()};
 function paintTool(){out.replaceChildren();let raw=input.value.trim().split(/[\s,;|\-]+/).filter(Boolean),a=uniq(raw);if(raw.some(n=>!/^\d{2}$/.test(n))){out.append(E('p','Chỉ nhập số 00–99, mỗi số gồm 2 chữ số.'));return}if(a.length>13){out.append(E('p','Tối đa 13 số để ghép gọn trên điện thoại.'));return}let b=combo(a,Number(k.value));out.append(E('p',a.length+' số · '+b.length+' bộ'),E('pre',b.map(x=>x.join('-')).join('\n')),btn('COPY',()=>copy(b.map(x=>x.join('-')).join('\n'))))}
 source.value=initial;k.value=String(initialK);source.onchange();
}
function compare(){
 let r=chooseTop();if(!r)return;let {d,body}=dialog('THỬ NGHIỆM / ĐỐI CHỨNG');d.classList.add('u2411-trial-dialog');
 body.append(E('small',r.date+' · BTL/STL cũ và V7 được giữ để đối chứng, không ghi đè lịch sử.'));
 if(numbers(r,20).length)body.append(hopCard(r,()=>{d.close();hopDialog()}));
 let comparisons=E('div');comparisons.className='u243-actions';comparisons.append(btn('So sánh HỢP 6 / V7',()=>{d.close();history('hop')}),btn('Tổng hợp STL / V7',()=>{d.close();history('compare')}));comparisons.append(btn('HỢP 4 mới · LS X2',()=>{d.close();hop4Dialog()}),btn('Lịch sử V7 cũ',()=>{d.close();history('all')}),btn('V7 · X2 cũ',()=>{d.close();history(3)}),btn('V7 · X3 cũ',()=>{d.close();history(4)}));comparisons.append(btn('BTL cũ · LS',()=>{d.close();history(0)}),btn('STL ĐB+G2 cũ · LS',()=>{d.close();if(window.royalOpenSTL)window.royalOpenSTL(undefined,0,true);else history(44)}));body.append(comparisons);const oldV7=E('details');oldV7.append(E('summary','V7 cũ · chi tiết'),chips(numbers(r,2)),btn('Lịch sử V7',()=>{d.close();history(2)}),btn('Khóa V7 cũ',lock));body.append(oldV7);
 let list=E('div');list.className='u2411-trials';body.append(list);
 const openHistory=i=>{d.close();history(i)};
 function trialCard(i,label,source,historyIds,wide=false){
  let c=stats(r,i);if(!c.a.length)return;let sec=E('div');sec.className='u2411-trial-card'+(wide?' u2411-wide':'');
  sec.append(E('h4',label),chips(c.a,c.h,true,r.z?.length===27),E('small',freq(r,i,[30,90])),E('small',isLocked(r,i)?'★ Đã khóa':r.z?.length?describe(r,i).st:'Chưa khóa'));
  let bar=E('div');bar.className='u2411-trial-actions';bar.append(btn('Copy',()=>copy(c.a.join(' '))));if(source)bar.append(btn('Ghép xiên',()=>{d.close();builder(source)}));bar.append(btn('Lịch sử',()=>openHistory(i)));sec.append(bar);
  if(historyIds?.length){let h=E('div');h.className='u2411-trial-actions';for(let i of historyIds){let c=stats(r,i);h.append(btn('X'+c.k+' · LS',()=>openHistory(i)))}sec.append(h)}
  list.append(sec)
 }
 trialCard(9,'BTL thử',null,[]);trialCard(10,'STL thử','STL thử',[35]);
 trialCard(17,'STL HỢP','STL HỢP',[18,19],true);
 trialCard(7,'V11','V11',[7,28,29],true);
 trialCard(8,'TOP4','TOP4 thử',[8,30,31],true);
 let group=E('div');group.className='u2411-trial-card u2411-wide';group.append(E('h4','TOP1 – TOP4 · TỪNG VỊ TRÍ'));let g=E('div');g.className='u2411-top4-slots';
 for(let i=11;i<=14;i++){let c=stats(r,i),b=btn('',()=>openHistory(i));b.append(E('small',names[i]),E('strong',c.a[0]||'—'),E('small',freq(r,i,[30])));if(c.w.length)b.classList.add('u247-good');g.append(b)}group.append(g,E('small','Bấm từng số để xem lịch sử'));list.append(group);
 trialCard(15,'HỢP 5','5 số thử',[15,16,32],true);
 trialCard(24,'HỢP RỘNG','HỢP rộng',[25,26,27],true);
 let refs=E('details');refs.append(E('summary','LÊ8 / VIP5 · lịch sử riêng'));
 for(let [label,i,ids] of [['VIP5',42,[36,37,38]],['LÊ8',43,[39,40,41]]]){let box=E('div');box.className='u2411-expanded-ref';box.append(E('h4',label),chips(numbers(r,i)),btn('Ghép xiên',()=>{d.close();builder(label)}),btn('Lịch sử',()=>openHistory(i)));for(let j of ids)box.append(btn('X'+kinds[j]+' · LS',()=>openHistory(j)));refs.append(box)}body.append(refs);
 let legacy=E('details');legacy.append(E('summary','Đối chứng V8 / V9'));r.compare?.forEach((a,i)=>{if(a)legacy.append(E('h4','V'+(i+8)),chips(a),btn('Copy',()=>copy(a.join(' '))))});body.append(legacy);
}
function topLotoSnapshot(){
 const r=chooseTop();if(!r)return null;
 const saved=hop4Store(),groups=[1,2,4].map(n=>hop4Loto(r,saved,n));
 if(groups.some(g=>!g?.a?.length))return null;
 return {date:r.date,groups,locked:hop4Snap(r.date,saved),done:r.z?.length===27};
}
function topLotoText(s=topLotoSnapshot()){
 if(!s)return '';return ['MANH JP MB · ROYAL PRO', 'TOP LÔ · MIỀN BẮC',s.date.split('-').reverse().join('/'),...s.groups.map((g,i)=>['BTL','STL','TỨ THỦ LÔ'][i]+': '+g.a.join(' '))].join('\n');
}
function exportTopLoto(){
 const s=topLotoSnapshot();if(!s)return alert('Chưa có đủ nguồn TOP LÔ.');
 const c=E('canvas');c.width=900;c.height=680;const x=c.getContext('2d');if(!x)return alert('Thiết bị chưa hỗ trợ xuất ảnh.');
 function draw(){
  x.fillStyle='#10382e';x.fillRect(0,0,c.width,c.height);
  x.strokeStyle='#aa9361';x.lineWidth=2;const rect=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r);x.stroke()};
  rect(18,18,864,644,24);
  x.textAlign='center';x.textBaseline='middle';x.fillStyle='#e9cb88';x.font='bold 29px system-ui';x.fillText('MANH JP MB · ROYAL PRO',450,66);
  x.font='bold 38px system-ui';x.fillText('TOP LÔ · MIỀN BẮC',450,120);
  x.fillStyle='#c9d6c9';x.font='24px system-ui';x.fillText(s.date.split('-').reverse().join('/')+' · '+(s.locked?'Đã lưu bản thử':'Thử nghiệm'),450,166);
  const positions=[[40,208,402,178],[458,208,402,178],[40,402,820,210]];
  s.groups.forEach((g,i)=>{
   const [a,b,w,h]=positions[i];rect(a,b,w,h,18);
   x.fillStyle='#e9cb88';x.font='bold 25px system-ui';x.fillText(['BẠCH THỦ LÔ','SONG THỦ LÔ','TỨ THỦ LÔ'][i],a+w/2,b+38);
   const step=i===2?132:120,start=a+w/2-(g.a.length-1)*step/2;
   g.a.forEach((n,j)=>{x.fillStyle=g.h[j]>0?'#96e1b4':s.done?'#e6aaaa':'#e9cb88';x.font='bold 54px system-ui';x.fillText(n+(g.h[j]>0?'×'+g.h[j]:''),start+j*step,b+(i===2?120:116),step-10)});
  });
 }draw();previewImage(c,'ROYAL_TOP_LO_'+s.date+'.png');
}
actions.append(btn('COPY',()=>{const t=topLotoText();if(t)copy(t);else alert('Chưa có đủ nguồn TOP LÔ.')}),btn('Xuất ảnh',exportTopLoto));
actions.classList.add('u2472-h4-actions');const saveTTL=btn('Lưu bản thử',()=>hop4Save(data.at(-1)));saveTTL.hidden=true;actions.append(btn('Kiểm định X2–X4',hop4Dialog),btn('Đối chứng cũ',compare),saveTTL);
const southEntry=btn('',()=>window.royalOpenSTL?.(southEntry,1));southEntry.className='royal-xsmn-shortcut royal-south-card';southEntry.setAttribute('aria-label','STL miền Nam · lịch sử');const southTitle=E('strong','XSMN · SONG THỦ LÔ'),southNumbers=E('div'),southMeta=E('small');southNumbers.className='royal-stl-inline-numbers';southEntry.append(southTitle,southNumbers,southMeta);
function paintSouthCard(){const q=window.royalGetSouthSTLCard?.();if(!q){southMeta.textContent='Chờ dữ liệu miền Nam';return}const sig=[q.date,q.station,q.pair.join(' '),q.waiting].join('|');if(southEntry.dataset.sig===sig)return;southEntry.dataset.sig=sig;southNumbers.replaceChildren(...q.pair.map(n=>E('span',n)));southMeta.textContent=q.date.split('-').reverse().join('/')+' · '+q.station+' · '+(q.waiting?'Chờ cập nhật KQ':'Lịch sử ›');}
window.addEventListener('royal-stl-south-change',paintSouthCard);

function update(){
 let local=typeof rows!=='undefined'&&Array.isArray(rows)?rows:[];let input=[...new Map([...archive,...local].map(r=>[r[0],r])).values()].filter(r=>r.length===28&&r.slice(1).every((n,i)=>typeof n==='string'&&new RegExp('^\\d{'+(i<10?5:i<20?4:i<23?3:2)+'}$').test(n))).sort((a,b)=>a[0].localeCompare(b[0])).slice(-1186);
 let sig=JSON.stringify(input);if(sig===signature||input.length<455)return;signature=sig;worker?.terminate();worker=new Worker('./tu-thu-engine.js?v=2411');loadStatus='Đang tính từ dữ liệu MASTER';paint();
 worker.onmessage=e=>{if(e.data.error){loadStatus=e.data.error;paint();return}const pairs=stlDG2Rows(input),h4=hop4Rows(input);data=e.data.data.map(r=>({...r,stlDG2:pairs.get(r.date)||[],hop4:h4.get(r.date)||null}));loadStatus='Đã đồng bộ MASTER';paint();window.dispatchEvent(new Event('royal-hopwide-ready'))};worker.onerror=()=>{loadStatus='Lỗi tính toán';paint()};worker.postMessage(input);
}
const old=window.royalLiveUpdate;
window.royalHeadObservedDB=d=>liveMeta[d]?.slots?.[0]?.[0]||null;window.addEventListener('royal-head-change',()=>renderLive());
window.royalSTLLiveSnapshot=d=>{let m=liveMeta[d];return m?{date:d,tails:(partial[d]||[]).slice(),source:m.source,at:m.at}:null};
window.royalLiveUpdate=(d,a,s)=>{old?.(d,a,s);const lens=[5,5,5,5,4,4,3,2],counts=[1,1,2,6,4,6,3,4];if(!/^\d{4}-\d{2}-\d{2}$/.test(d||'')||!Array.isArray(a)||a.length!==8||!a.every((g,i)=>Array.isArray(g)&&g.length===counts[i]))return;const source=String(s||'LIVE'),prev=liveMeta[d],slots=a.map((g,i)=>g.map((n,j)=>typeof n==='string'&&new RegExp('^\\d{'+lens[i]+'}$').test(n)?n:prev?.source===source?prev.slots[i][j]:null)),z=slots.flat().filter(Boolean).map(n=>n.slice(-2));if(!z.length||z.length<(partial[d]?.length||0))return;if(prev&&prev.source===source&&JSON.stringify(prev.slots)===JSON.stringify(slots))return;partial[d]=z;liveMeta[d]={source,at:Date.now(),slots};for(let key of Object.keys(partial))if(key<day()&&Object.keys(partial).length>4){delete partial[key];delete liveMeta[key]}paint();window.dispatchEvent(new Event('royal-stl-live'))};
fetch('./xsmb.csv').then(r=>{if(!r.ok)throw Error();return r.text()}).then(t=>{archive=t.trim().split(/\r?\n/).slice(1).map(s=>s.split(','));update()}).catch(()=>{loadStatus='Chưa tải được lịch sử MASTER';paint();update()});
window.addEventListener('royal-master-change',()=>{mount();update()});window.addEventListener('storage',e=>{if(e.key===STORAGE){locks=readStore().locked||{};paint()}});document.addEventListener('visibilitychange',()=>{if(!document.hidden){mount();update()}});setInterval(()=>{if(!document.hidden){mount();update()}},30000);setInterval(scoreClock,1000);window.addEventListener('royal-tab-change',scoreClock);mount();paint();
})();
