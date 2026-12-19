(function(g){
'use strict';
const uniq=a=>[...new Set((a||[]).filter(n=>n!==null&&n!==undefined&&/^\d{1,2}$/.test(String(n))).map(n=>String(n).padStart(2,'0')))];
const C=(n,k)=>{if(n<k)return 0;let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return Math.round(v)};
const rates={2:17,3:65,4:188},stakes={2:30000,3:20000,4:10000};
const names={TOP4:'TOP4 thử nghiệm',Union:'PA gộp',Common:'PA đồng thuận',LE8:'LÊ 8',LE1:'LÊ nhóm I',LE2:'LÊ nhóm II',VIP:'VIP 5'};
for(const w of [30,365])for(const n of [3,4,5,8,10])names['PA'+w+'-'+n]='PA'+w+' TOP'+n;
const keys=[...Object.keys(names).filter(k=>k.startsWith('PA')), 'TOP4','Union','Common','LE8','LE1','LE2','VIP'];
function build(all,pa,le){
 const rows=new Map(all.slice(-1185).map(x=>[x[0],x.slice(1).map(y=>String(y).padStart(2,'0').slice(-2))]));
 return (pa?.history||[]).flatMap(h=>{
  const t=rows.get(h.date),l=le?.[h.date];if(!t||t.length!==27||!l?.r)return [];
  const p=h.picks,sets={TOP4:h.four,Union:p.flat(),Common:p[0].filter(n=>p[1].includes(n)),LE8:l.p,LE1:l.p.slice(0,5),LE2:l.p.slice(5),VIP:l.vip};
  for(const [j,w] of [30,365].entries())for(const n of [3,4,5,8,10])sets['PA'+w+'-'+n]=p[j].slice(0,n);
  const win=new Set(t),stats={};for(const [k,a] of Object.entries(sets)){const b=uniq(a),valid=(a||[]).filter(n=>uniq([n]).length).length;stats[k]={n:b.length,h:b.filter(n=>win.has(n)).length,nh:t.filter(n=>b.includes(n)).length,dup:valid-b.length,missing:(a||[]).length-valid};}
  return [{date:h.date,distinct:win.size,stats}];
 }).sort((a,b)=>a.date.localeCompare(b.date));
}
function summarize(rows,key,k=0){
 let chosen=0,hit=0,nh=0,duplicates=0,missing=0,short=0,cost=0,pay=0,expected=0,randomPay=0,daysWin=0,bad=0,streak=0,maxStreak=0,balance=0,peak=0,drawdown=0,loss=0,maxLoss=0;const series=[];
 for(const row of rows){const s=row.stats[key];if(!s)continue;
  const combos=k?C(s.n,k):s.n,wins=k?C(s.h,k):s.h;
  if(!combos)continue;
  const c=k?(key==='LE8'?C(5,k)*stakes[k]:combos*stakes[k]):s.n*27000;
  const p=k?wins*c/combos*rates[k]:s.nh*99500;
  chosen+=combos;hit+=wins;nh+=s.nh;duplicates+=s.dup>0;missing+=s.missing>0;short+=s.dup>0||s.missing>0;cost+=c;pay+=p;
  expected+=k?combos*C(row.distinct,k)/C(100,k):s.n*row.distinct/100;
  randomPay+=k?c*rates[k]*C(row.distinct,k)/C(100,k):s.n*0.27*99500;
  daysWin+=wins>0;streak=wins?0:streak+1;maxStreak=Math.max(streak,maxStreak);
  loss=p<c?loss+1:0;maxLoss=Math.max(loss,maxLoss);bad+=p<c;
  balance+=p-c;peak=Math.max(peak,balance);drawdown=Math.max(drawdown,peak-balance);series.push({date:row.date,value:balance});
 }
 return {chosen,hit,nh,duplicates,missing,short,cost,pay,net:pay-cost,roi:cost?(pay-cost)/cost:null,rate:chosen?hit/chosen:null,randomRate:chosen?expected/chosen:null,randomROI:cost?(randomPay-cost)/cost:null,days:series.length,daysWin,bad,streak,maxStreak,drawdown,maxLoss,series};
}
const api={uniq,C,build,summarize,keys,names};if(typeof module!=='undefined'){module.exports=api;return}
let input=null,host,body,period,choice,previous='';const fmt=n=>Math.round(n).toLocaleString('vi-VN'),pct=n=>n===null?'—':(n*100).toFixed(1)+'%',signed=n=>(n>0?'+':'')+fmt(n);
function tag(t,txt){const n=document.createElement(t);if(txt!==undefined)n.textContent=txt;return n;}
function td(row,values){for(const x of values)row.append(tag('td',String(x)));return row;}
function table(head,rows){const wrap=tag('div');wrap.className='audit-scroll';const t=tag('table');const th=tag('tr');for(const h of head)th.append(tag('th',h));t.append(th);for(const r of rows)t.append(td(tag('tr'),r));wrap.append(t);return wrap;}
function chart(s){const wrap=tag('div'),c=tag('canvas');c.width=720;c.height=220;c.style.width='100%';c.style.height='auto';c.setAttribute('aria-label','Biểu đồ lãi lỗ lũy kế giả định');wrap.append(c);const x=c.getContext('2d');if(!x||!s.length)return wrap;
 const a=[0,...s.map(q=>q.value)],min=Math.min(0,...a),max=Math.max(0,...a),den=max-min||1,y=v=>185-(v-min)/den*150;x.fillStyle='#151515';x.fillRect(0,0,c.width,c.height);x.strokeStyle='#777';x.beginPath();x.moveTo(18,y(0));x.lineTo(700,y(0));x.stroke();x.strokeStyle='#e9cb88';x.lineWidth=3;x.beginPath();a.forEach((v,i)=>{let xx=18+682*i/(a.length-1);i?x.lineTo(xx,y(v)):x.moveTo(xx,y(v))});x.stroke();x.font='16px sans-serif';x.fillStyle='#ddd';x.fillText(s[0].date,18,211);x.textAlign='right';x.fillText(s.at(-1).date,700,211);x.fillText('Lũy kế '+signed(s.at(-1).value)+' VND',700,19);return wrap;}
function paint(){if(!host?.open||document.hidden)return;if(!input){body.textContent='Chưa có thống kê của kỳ hiện tại.';return}const sig=input.id+'|'+period.value+'|'+choice.value;if(previous===sig)return;previous=sig;
 if(!input.rows)input.rows=build(input.all,input.pa,input.le);const rows=input.rows.slice(-Number(period.value));body.replaceChildren();if(!rows.length){body.textContent='Chưa đủ dữ liệu hồi cứu.';return}
 body.append(tag('p',rows.length+' kỳ · '+rows[0].date+' – '+rows.at(-1).date+' · Hồi cứu, không phải vé đã chốt.'));
 body.append(tag('h3','Lô 2D · 1 điểm/số'),table(['Dàn','Trúng / số','Ngẫu nhiên','ROI','Chuỗi MISS dài nhất','Ngày trùng','Ngày thiếu'],keys.map(k=>{const s=summarize(rows,k);return [names[k],s.hit+'/'+s.chosen+' · '+pct(s.rate),pct(s.randomRate),pct(s.roi),s.maxStreak,s.duplicates,s.missing]})));
 body.append(tag('h3','XIÊN · Mô phỏng'),table(['Dàn','Bộ trúng','Vốn (VND)','Lãi/lỗ (VND)','ROI','ROI ngẫu nhiên','MISS dài nhất'],['VIP','LE8'].flatMap(key=>[2,3,4].map(k=>{const s=summarize(rows,key,k);return [names[key]+' X'+k,s.hit+'/'+s.chosen,fmt(s.cost),signed(s.net),pct(s.roi),pct(s.randomROI),s.maxStreak]}))));
 const [key,n]=choice.value.split(':'),k=Number(n),s=summarize(rows,key,k);body.append(tag('h3','Lãi/lỗ lũy kế · '+names[key]+(k?' X'+k:'')),chart(s.series),tag('p','Vốn '+fmt(s.cost)+' · Thưởng '+fmt(s.pay)+' · Lãi/lỗ '+signed(s.net)+' VND'),tag('p','Sụt giảm tối đa: '+fmt(s.drawdown)+' VND · Chuỗi lỗ dài nhất: '+s.maxLoss+' kỳ · Hiện tại '+s.streak+' kỳ không trúng.'));
 if(s.streak>=3||s.roi<0)body.append(tag('p','Cảnh báo: Hiệu suất âm hoặc chuỗi không trúng kéo dài. Không tăng vốn để gỡ lỗ.'));
 const recent=summarize(rows.slice(-7),key,k),prior=summarize(rows.slice(-30,-7),key,k);if(prior.days&&recent.rate!==null&&prior.rate!==null&&recent.rate<prior.rate)body.append(tag('p','Cảnh báo suy giảm: 7 kỳ cuối '+pct(recent.rate)+' so với '+pct(prior.rate)+' ở các kỳ trước trong cửa sổ 30 kỳ.'));
 body.append(tag('small','Lô: 27.000/điểm, 99.500/nháy. VIP X2 30k/bộ, X3 20k/bộ, X4 giả định 10k/bộ; LÊ chia đều cùng vốn ngày. X4 ×188 áp dụng cho mô phỏng, không sửa vé cũ. Đối chứng ngẫu nhiên dựa trên số đuôi khác nhau thực tế mỗi ngày. Hồi cứu không chứng minh khả năng dự báo.'));
}
function mount(){if(host)return;const target=document.querySelector('#panel-loto');if(!target)return;host=tag('details');host.className='royal-lo-audit';host.append(tag('summary','♛ LÔ AUDIT PRO · U22'));
 const lab=tag('label','Chu kỳ kiểm định ');period=tag('select');for(const v of [7,15,30,90,180,365]){const o=tag('option',v+' kỳ');o.value=v;period.append(o)}period.value='365';lab.append(period);
 const l2=tag('label','Biểu đồ ');choice=tag('select');for(const key of keys){const o=tag('option',names[key]);o.value=key+':0';choice.append(o)}for(const key of ['VIP','LE8'])for(const k of [2,3,4]){const o=tag('option',names[key]+' X'+k);o.value=key+':'+k;choice.append(o)}choice.value='VIP:3';l2.append(choice);body=tag('div');host.append(lab,l2,body);target.append(host);host.ontoggle=paint;period.onchange=choice.onchange=paint;document.addEventListener('visibilitychange',paint);}
g.royalLoAudit={publish(id,all,pa,le){mount();input={id,all:all.slice(-1185),pa,le};paint();},clear(){input=null;previous='';paint();}};mount();
})(globalThis);
