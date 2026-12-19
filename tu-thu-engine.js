function royalVipSlots(p,picks){const g=[p[2],p[4],picks[0][3],picks[1][4]].filter(v=>v!=='—'&&v!=null),a=[...new Set(g.map(v=>String(v).padStart(2,'0')))].slice(0,3);while(a.length<3)a.push('—');return [...a,picks[0][1],picks[0][5]].map(n=>n==null?'—':String(n).padStart(2,'0'))}
function generate(all){const N=all.length,w=Array.from({length:27},(_,i)=>i<10?5:i<20?4:i<23?3:2),groups=[0,1,2,2,3,3,3,3,3,3,4,4,4,4,5,5,5,5,5,5,6,6,6,7,7,7,7].flatMap((g,i)=>Array(w[i]).fill(g)),x=all.map(r=>r.slice(1).map((v,i)=>String(v).padStart(w[i],'0')).join('').split('').map(Number)),H=all.map(r=>{let a=new Uint8Array(100);r.slice(1).forEach(v=>a[+v%100]++);return a}),rank=s=>Array.from({length:s.length},(_,i)=>i).sort((a,b)=>s[b]-s[a]||a-b),norm=s=>{let m=s.reduce((a,b)=>a+b,0)/100,d=Math.sqrt(s.reduce((a,b)=>a+(b-m)**2,0)/100)+1e-9;return s.map(v=>(v-m)/d)},paths=[];for(let i=0;i<107;i++)for(let j=i+1;j<107;j++){let a=groups[i],b=groups[j],k=(a===5&&b===6||a===3&&b===7||a===3&&b===4)?0:a===4&&b===5?1:a===3&&b===3?2:a===3&&b===5?3:-1;paths.push([i,j,k])}let streak=new Uint16Array(paths.length),hist=[],out={};for(let t=Math.max(90,N-1095);t<=N;t++){let den=Array(100).fill(10),a=Array(100).fill(0),b=Array(100).fill(0),counts=Array.from({length:4},()=>Array(100).fill(0)),mx=counts.map(v=>v.slice());for(let l=0;l<paths.length;l++){let [i,j,k]=paths[l],n=x[t-1][i]*10+x[t-1][j],r=x[t-1][j]*10+x[t-1][i],o=x[t-2][i]*10+x[t-2][j],v=x[t-2][j]*10+x[t-2][i],p=x[t-3][i]*10+x[t-3][j],q=x[t-3][j]*10+x[t-3][i];den[n]++;den[r]++;if(H[t-1][o]||H[t-1][v]){a[n]++;a[r]++;if(!(H[t-2][p]||H[t-2][q])){b[n]++;b[r]++}}if(k>=0&&streak[l]>=3){counts[k][n]++;mx[k][n]=Math.max(mx[k][n],streak[l])}if(t<N)streak[l]=H[t][n]?streak[l]+1:0}a=a.map((v,i)=>v/den[i]);b=b.map((v,i)=>v/den[i]);let f=w=>Array.from({length:100},(_,i)=>{let s=0;for(let j=t-w;j<t;j++)s+=!!H[j][i];return s/w}),c=f(7),d=[c,f(15),f(30),f(90)],m=c.map((_,i)=>d.reduce((s,v)=>s+v[i],0)/4),z=norm(c),ranks=[a,b,c,m,norm(a).map((v,i)=>v+.25*z[i]),norm(b).map((v,i)=>v+.25*z[i])].flatMap(s=>rank(s).slice(0,10));if(hist.length>=365){let picks=[30,365].map(w=>{let s=Array(60).fill(0);for(let h of hist.slice(-w))h.forEach((v,i)=>s[i]+=v);return [...new Set(rank(s).map(i=>ranks[i]))].slice(0,10)}),L=counts.map((s,k)=>rank(s).filter(n=>s[n]>0).sort((a,b)=>s[b]-s[a]||mx[k][b]-mx[k][a]||a-b)),p=[L[0][1],L[0][2],L[1][0],L[2][0],L[3][1],picks[0][4],picks[0][9],picks[1][0]].map(n=>n===undefined?'—':String(n).padStart(2,'0'));let date=t<N?all[t][0]:new Date(Date.parse(all[N-1][0])+86400000).toISOString().slice(0,10);out[date]={p,vip:royalVipSlots(p,picks),r:t<N?all[t].slice(1).map(v=>String(v).padStart(2,'0').slice(-2)):null,source:'replay'}}if(t<N)hist.push(ranks.map(n=>+!!H[t][n]))}return out}
if(typeof module!=='undefined')module.exports=generate;

function topPA(all){const N=all.length;if(N<455)throw Error('Cần ít nhất 455 kỳ');const x=all.map(r=>r.slice(1).map((v,i)=>String(v).padStart(i<10?5:i<20?4:i<23?3:2,'0')).join('').split('').map(Number));const y=all.map(r=>{let a=new Uint8Array(100);r.slice(1).forEach(v=>a[+v%100]=1);return a});const rank=s=>Array.from({length:s.length},(_,i)=>i).sort((a,b)=>s[b]-s[a]||a-b);const norm=s=>{let m=s.reduce((a,b)=>a+b,0)/100,d=Math.sqrt(s.reduce((a,b)=>a+(b-m)**2,0)/100)+1e-9;return s.map(v=>(v-m)/d)};const hist=[],history=[];let next,priority;for(let t=Math.max(90,N-1095);t<=N;t++){let den=Array(100).fill(10),a=Array(100).fill(0),b=Array(100).fill(0);for(let i=0;i<107;i++)for(let j=i+1;j<107;j++){let n=x[t-1][i]*10+x[t-1][j],r=x[t-1][j]*10+x[t-1][i],o=x[t-2][i]*10+x[t-2][j],v=x[t-2][j]*10+x[t-2][i],p=x[t-3][i]*10+x[t-3][j],q=x[t-3][j]*10+x[t-3][i];den[n]++;den[r]++;if(y[t-1][o]||y[t-1][v]){a[n]++;a[r]++;if(!(y[t-2][p]||y[t-2][q])){b[n]++;b[r]++}}}a=a.map((v,i)=>v/den[i]);b=b.map((v,i)=>v/den[i]);let f=w=>Array.from({length:100},(_,i)=>{let s=0;for(let j=t-w;j<t;j++)s+=y[j][i];return s/w}),c=f(7),d=[c,f(15),f(30),f(90)],m=c.map((_,i)=>d.reduce((s,v)=>s+v[i],0)/4),z=norm(c),ranks=[a,b,c,m,norm(a).map((v,i)=>v+.25*z[i]),norm(b).map((v,i)=>v+.25*z[i])].flatMap(s=>rank(s).slice(0,10));if(hist.length>=365){let picks=[30,365].map(w=>{let s=Array(60).fill(0);for(let h of hist.slice(-w))h.forEach((v,i)=>s[i]+=v);return [...new Set(rank(s).map(i=>ranks[i]))].slice(0,10)});let pos=Array(20).fill(0);for(const h of history.slice(-30))h.picks.flat().forEach((n,i)=>{if(h.hits[Math.floor(i/10)].includes(n))pos[i]++});let four=[...new Set(rank(pos).map(i=>picks.flat()[i]))].slice(0,4);if(t===N){next=picks;priority=four}else history.push({date:all[t][0],picks,hits:picks.map(p=>p.filter(n=>y[t][n])),four,fh:four.filter(n=>y[t][n])})}if(t<N)hist.push(ranks.map(n=>y[t][n]))}return {next,priority,history}}
function combine(rows){
let a=generate(rows),b=topPA(rows),hist=b.history.concat({picks:b.next,four:b.priority})
Object.entries(a).forEach(([d,t],i)=>{let h=hist[i];if(h.date&&h.date!==d)throw Error('Ngày không khớp');t.extra=h.picks.flat().concat(h.four).map(n=>String(n).padStart(2,'0'))})
return a}
nums=t=>t.vip.concat(t.p,t.extra)
function calculate(a,g,len=37){
let counts=a.map(t=>{let f={};for(let n of t.r||[])f[n]=(f[n]||0)+1;return f})
let result=[]
for(let i=a.length-439-g;i<a.length;i++){
 if(i+g>=a.length-1&&i!=a.length-1)continue
 let slots=nums(a[i]).slice(0,len).map((n,k)=>({n,k,h:0,m:0,mask:0n})),covered=0n,p=[]
 for(let j=i-g-90;j<i-g;j++){
 let f=counts[j+g],bit=1n<<BigInt(j-i+g+90)
 nums(a[j]).slice(0,len).forEach((n,k)=>{if(f[n]){slots[k].h++;slots[k].m+=f[n];slots[k].mask|=bit}})}
 while(p.length<4){
 let pool=slots.filter(s=>/^\d\d$/.test(s.n)&&!p.some(x=>x.n===s.n))
 for(let s of pool){let bits=s.mask&~covered;s.r=0;while(bits){s.r++;bits&=bits-1n}}
 let best=pool.sort((u,v)=>v.r-u.r||v.h-u.h||v.m-u.m||u.k-v.k)[0]
 if(!best)throw Error('Thiếu số')
 p.push(best);covered|=best.mask}
 result.push({d:a[i+g]?.date,p:p.map(s=>({...s,c:counts[i+g]?.[s.n]||0}))})}
 return result}
const names=['P30','P365','TOP 4','VIP 5','LÊ 8','V2','V3','ĐB'],labels=['BTL','STL','Tứ thủ'],sizes=[1,2,4]
function adaptive(a){
 let start=a.length-1-438
 let paths=[13,37].map(len=>calculate(a,0,len).map(r=>r.p.map(t=>t.n)))
 let series=sizes.map(()=>names.map(()=>[])),out=[]
 for(let i=start;i<a.length;i++){
 let t=a[i],j=i-start,src=[t.extra.slice(0,10),t.extra.slice(10,20),t.extra.slice(20),t.vip,t.p,paths[0][j],paths[1][j],t.db].map(p=>[...new Set(p.filter(n=>/^\d\d$/.test(n)))])
 let f={};for(let n of t.r||[])f[n]=(f[n]||0)+1
 let results=sizes.map((n,k)=>{
 let cand=src.map((list,m)=>{
 let p=list.slice(0,n),past=series[k][m]
 let windows=[14,30,90].map(w=>{
 let z=past.slice(-w).filter(x=>x!==null),hits=z.filter(v=>v>0).length,roi=z.reduce((s,x)=>s+Math.min(1,x/(n*270000)),0)
 return {hits,count:z.length,score:(hits+0.25*roi)/(z.length||1)}})
 let score=windows[0].score*0.2+windows[1].score*0.3+windows[2].score*0.5
 let more=[];let short=(ws)=>ws.reduce((s,w,i)=>{
 let z=past.slice(-w).filter(v=>v!==null)
 more.push([z.filter(v=>v>0).length,z.length]);return s+[0.5,0.3,0.2][i]*z.reduce((v,r)=>v+(r>0?1:0)+.25*Math.min(1,r/(270000*n)),0)/(z.length||1)
 },0)
 let cold=past.slice(-2).length===2&&past.slice(-2).every(x=>x<0)
 let scores=[score,short([3,7,14]),short([7,14,30]),score-(cold?3:0)]
 return {m,p,windows,score,scores,cold,more,ok:(m!==7||n===2)&&p.length===n&&windows[2].count>=75}
 })
 let order=cand.filter(x=>x.ok).sort((x,y)=>y.score-x.score||x.m-y.m)
 let choices=[0,1,2,3].map(q=>order.slice().sort((x,y)=>y.scores[q]-x.scores[q]||x.m-y.m)[0])
 let best=order[0]
 if(t.r)for(let c of cand){
 c.nums=c.p.map(n=>f[n]||0);c.h=c.nums.reduce((s,v)=>s+v,0)
 c.net=c.p.length===n?c.h*995000-n*270000:null
 series[k][c.m].push(c.net)}
 let old=choices.map((_,q)=>order.filter(c=>c.m<7).sort((x,y)=>y.scores[q]-x.scores[q]||x.m-y.m)[0])
 return {best,cand,order,choices,old}
 })
 if(j>=90)out.push({date:t.date,results,vip:src[3],le:src[4]})
 }
 return out
}
const el=id=>document.getElementById(id),cash=n=>(n>0?'+':'')+n.toLocaleString('vi-VN'),grade=n=>n>0?'WIN':n<0?'MISS':'HÒA',cls=n=>n>0?'pos':n<0?'neg':'even'
function setup(input){let hist=Object.entries(combine(input)),a=hist.map(([date,t],j)=>{
 let d=input[input.length-hist.length+j][1],n=d[0]+d[4],rev=n[1]+n[0]
 return {...t,date,db:[n,n===rev?String((+n[0]+5)%10).repeat(2):rev]}});return adaptive(a)}

function combine7(t){
 const st=t.results[1],db=st.cand[7],rank=st.order.filter(c=>c.m!==7).sort((a,b)=>b.scores[1]-a.scores[1]||a.m-b.m)
 let p=db.p.slice(),sources=[],hits=[...(db.nums||[])];
 for(let c of rank)for(let i=0;i<2;i++)if(p.length<4&&!p.includes(c.p[i])){p.push(c.p[i]);sources.push(names[c.m]);hits.push(c.nums?.[i]||0)}
 if(p.length!==4||rank[0]!==st.old[1])throw Error('Dữ liệu không hợp lệ')
 if(!db.nums)return {date:t.date,p,sources};const a=db.h,b=hits.slice(2).reduce((x,y)=>x+y,0)
 return {date:t.date,p,sources,hits,a,b,dup:rank[0].p.some(n=>db.p.includes(n)),v5:rank[0].p,tot:a+b,net:[(a+b)*497500-540000,a*995000-540000,rank[0].net,t.results[2].old[1].net/2]}
}
function metrics(v,i){
 let win=0,loss=0,streak=0,total=0,miss=0
 for(let row of v){let x=row.net[i];win+=+(x>0);miss+=+(x<0);loss=x<0?loss+1:0;streak=Math.max(loss,streak);total+=x}
 return [win,miss,streak,total]
}
function v10(input){
 let series=setup(input),past=[],out=[],track=[]
 for(let i=0;i<series.length;i++){
  const t=series[i],old=combine7(t),base=old.p,st=t.results[1],rank=st.order.filter(c=>c.m!==7).sort((a,b)=>b.scores[1]-a.scores[1]||a.m-b.m)
  let pool=[...new Set(rank.flatMap(c=>c.p))].filter(n=>!base.includes(n)).slice(0,2)
  let opts=[2,3].flatMap(pos=>[0,1].map(k=>({pos,n:pool[k]})))
  let candidates=opts.map(({pos,n},k)=>{
   let p=base.slice();p[pos]=n
   let stats=[15,30,60,90].map(w=>{
    let a=past.slice(-w).map(x=>x[k]).filter(Boolean)
    return {days:a.length,w:a.reduce((s,x)=>s+x.win,0),h:a.reduce((s,x)=>s+x.h,0)}
   })
   let ok=n&&stats[3].days>=75&&stats.slice(1).every(x=>x.w>0&&x.h>0)&&stats[0].w>=0&&stats[0].h>=0
   let score=stats.reduce((s,x,j)=>s+[.4,.3,.2,.1][j]*(x.w+x.h*.25)/Math.max(x.days,1),0)
   return {p,ok,score,stats,pos,n}
  })
  let best=candidates.filter(c=>c.ok).sort((x,y)=>y.score-x.score)[0],p=best?best.p:base
  let trial=p
  let allow=[30,60].every(n=>{
   let h=track.slice(-n)
   return h.length===n&&h.reduce((s,r)=>s+r.w,0)>0&&h.reduce((s,r)=>s+r.h,0)>0
  })
  if(!allow)p=base
  let row={trial,allow,date:t.date,base,p,change:best&&allow?base[best.pos]+' → '+best.n:'Giữ V7',source:old.sources.join(' / '),dup:old.dup,stats:best?.stats}
  if(i<series.length-1){
    let a=input[input.length-series.length+i+1]
    if(a[0]!==t.date)throw Error('Lệch ngày')
    let z=a.slice(1).map(n=>n.slice(-2))
    let hit=p=>p.map(n=>z.filter(v=>v===n).length),sum=p=>hit(p).reduce((s,n)=>s+n,0)
    let prev=sum(base)
    track.push({w:Number(sum(trial)>=2)-Number(prev>=2),h:sum(trial)-prev})
    if(prev!==old.tot)throw Error('Sai số nháy')
    past.push(candidates.map(c=>{if(!c.n)return null;let h=sum(c.p);return {win:Number(h>=2)-Number(prev>=2),h:h-prev}}))
    row.z=z
  }
  out.push(row)
 }
 return out
}

const uniq=a=>[...new Set(a)], comb=(a,k)=>k===0?[[]]:a.flatMap((n,i)=>comb(a.slice(i+1),k-1).map(b=>[n,...b]));
function fit(hist,x){
 let p=x.length,A=x.map((_,i)=>Array.from({length:p+1},(_,j)=>i===j?20:0))
 for(let t of hist)for(let i=0;i<p;i++){
 let w=t.x[i];for(let j=0;j<p;j++)A[i][j]+=w*t.x[j];A[i][p]+=w*t.y}
 for(let i=0;i<p;i++){
 let a=A[i][i];for(let j=i;j<=p;j++)A[i][j]/=a
 for(let k=0;k<p;k++)if(k!==i){let b=A[k][i];for(let j=i;j<=p;j++)A[k][j]-=b*A[i][j]}}
 return x.reduce((s,v,i)=>s+v*A[i][p],0)
}
function learn8(run,input){
 let history=[],result=[],periods=[15,30,60,90],weights=[.4,.3,.2,.1]
 let f=input.map(row=>{let m={};for(let n of row.slice(1)){let r=n.slice(-2);m[r]=(m[r]||0)+1}return m})
 for(let [i,t] of run.entries()){
 let j=input.length+1-run.length+i,st=t.results[1],db=st.cand[7].p,seven=combine7(t),pool=st.cand.slice(0,7),hist=history.slice(-90)
 let feature=n=>{
 let z=f.slice(j-30,j).reverse().map(r=>r[n]||0)
 let gap=z.findIndex(x=>x>0)
 return [z[0],z.slice(0,7).reduce((a,b)=>a+b)/2,z.reduce((a,b)=>a+b)/4,Math.min(10,gap<0?10:gap)/5,...pool.map(c=>+c.p.includes(n))]}
 let left=feature(db[0]),right=feature(db[1])
 let x=[1,...left.map((v,k)=>v-right[k]),...periods.map(w=>hist.slice(-w).reduce((s,a)=>s+a.y,0)/Math.sqrt(w))]
 const avg=fn=>periods.reduce((s,w,i)=>s+weights[i]*fn(hist.slice(-w))/w,0);let score=avg(h=>fit(h,x)*h.length),side=score>=0?0:1
 let candidates=pool.map((c,k)=>{
 let aug=[...new Set([...db,...c.p,...seven.p])].slice(2,4)
 let value=avg(h=>h.reduce((s,r)=>s+Number(r.dbh+r.extra[k]>=2),0))
 return {aug,k,value}}).sort((a,b)=>b.value-a.value||a.k-b.k)
 let best=candidates[0],p=db.concat(best.aug),row={p,side,source:names[best.k],date:t.date,old:seven.p,origin:input[j-1][1]}
 row.v5=st.old[1].p;let rank=[0,1,2,3,4,5,7].map(k=>({k,rate:avg(h=>h.filter(r=>r.net[k]>0).length)})).sort((a,b)=>b.rate-a.rate||a.k-b.k)
 row.rank=rank;row.chosen=rank[0].k
 if(j<f.length){
 let count=n=>f[j][n]||0,h=p.map(count),dbh=h[0]+h[1],extra=candidates.slice().sort((a,b)=>a.k-b.k).map(c=>c.aug.reduce((s,n)=>s+count(n),0))
 history.push({x,y:Number(h[0]>0)-Number(h[1]>0),dbh,extra})
 row.h=h;row.net=[h[side]*1990000,dbh*995000,h.reduce((a,b)=>a+b)*497500,seven.net[0]+540000,h[0]*1990000,h[1]*1990000,(h[side]*1990000)+0].map(a=>a-540000);row.net[7]=st.old[1].net;row.net[6]=row.net[row.chosen];history.at(-1).net=row.net
 }
 result.push(row)
 }
 return result.slice(-349)
}

function test9(base,input){
 const slots=names.slice(0,7).flatMap(n=>[n+' ①',n+' ②'])
 let pairs=[]
 for(let a=0;a<14;a++)for(let b=a+1;b<14;b++)pairs.push({a,b,hist:[]})
 let res=[]
 for(let [i,t] of base.entries()){
 let j=input.length+1-base.length+i,st=t.results[1],db=st.cand[7].p,L=st.cand.slice(0,7).flatMap(c=>c.p),v7=combine7(t)
 let valid=([x,y])=>new Set([...db,x,y]).size===4,order=[]
 for(let c of pairs){
 let p=[L[c.a],L[c.b]]
 if(!valid(p))continue
 let score=0
 for(let [w,weight] of [[15,.4],[30,.3],[60,.2],[90,.1]]){
 let h=c.hist.slice(-w).filter(Boolean),miss=h.filter(r=>!r.d)
 let rescue=(miss.filter(r=>r.b>=2).length+1)/(miss.length+10)
 let yieldScore=(h.reduce((s,r)=>s+r.b,0)+5.4)/(h.length+10)
 score+=weight*(rescue+.25*yieldScore)
 }
 order.push({score,p,a:c.a,b:c.b})}
 let win=order.sort((a,b)=>b.score-a.score||a.a-b.a||a.b-b.b)[0]
 let p=win?db.concat(win.p):v7.p
 let row={date:t.date,p,db,origin:input[j-1][1],src:win?[slots[win.a],slots[win.b]]:['V7','V7'],v7:v7.p}
 if(j<input.length){
 let f={};for(let n of input[j].slice(1)){let x=n.slice(-2);f[x]=(f[x]||0)+1}
 let count=x=>f[x]||0,h=p.map(count),d=h[0]+h[1],b=h[2]+h[3],b7=v7.p.slice(2).map(count).reduce((a,b)=>a+b)
 for(let c of pairs){let r=[L[c.a],L[c.b]];c.hist.push(valid(r)?{d,b:count(r[0])+count(r[1])}:null)}
 Object.assign(row,{d,b,h,b7,net:[10*d,5*(d+b7),5*(d+b),6*d+4*b7,6*d+4*b].map(x=>99500*x-540000)})}
 res.push(row)
 }
 return res.slice(-91)
}


// H6.1: votes across V7, V11 and TOP4; ties use DISTINCT hit-days in 30 prior draws.
function build(input){
 let base=setup(input),v8=new Map(learn8(base,input).map(t=>[t.date,t.p])),v9=new Map(test9(base,input).map(t=>[t.date,t.p]));
 let dateIndex=new Map(input.map((r,i)=>[r[0],i]));
 return base.map(t=>{
  let v=combine7(t).p,b=t.results[0].old[1].p,st=t.results[1].old[1].p,di=dateIndex.get(t.date),z=di==null?undefined:input[di].slice(1).map(n=>n.slice(-2));
  let top4=t.results[2].cand[2].p.slice(),v11=v.slice(),j=v11.indexOf(st[0]),n=t.le[3];if(j>=2&&n&&!v11.includes(n))v11[j]=n;
  let stl=v[1]!==st[1]?[v[1],st[1]]:st.slice(),btl=[st[1]],extra=top4.find(n=>!v.includes(n)),five=extra?[...v,extra]:v.slice();
  let hopWide=uniq([...v,...v11,...top4,...btl,...stl,...five]),sources=[v,v11,top4],f={};
  // For a future date, use the last 30 completed draws. For any historical date, exclude that date.
  let end=di==null?input.findIndex(r=>r[0]>=t.date):di;if(end<0)end=input.length;
  for(let r of input.slice(Math.max(0,end-30),end)){for(let x of uniq(r.slice(1).map(n=>n.slice(-2))))f[x]=(f[x]||0)+1}
  let vote=n=>sources.reduce((a,s)=>a+Number(s.includes(n)),0);
  let hop6=hopWide.slice().sort((x,y)=>vote(y)-vote(x)||(f[y]||0)-(f[x]||0)||hopWide.indexOf(x)-hopWide.indexOf(y)).slice(0,6);
  return {date:t.date,z,vip:t.vip,le:t.le,compare:[v8.get(t.date),v9.get(t.date)],lo:[b,st,v],xi:[v,uniq([...v,...t.le]),uniq([...t.vip,...t.le])],trial:{btl,stl,v11,top4,five,hopWide,hop6}}
 })
}
function calc(r,a,k){let h=a.map(n=>r.z?.filter(x=>x===n).length||0),win=a.filter((n,i)=>h[i]),sets=k?comb(a,k):[],won=k?comb(win,k):[],net=k&&sets.length?200000*(won.length*[0,0,17,65,188][k]/sets.length-1):null;return {h,win,sets,won,net,total:h.reduce((s,n)=>s+n,0)}}

self.onmessage=e=>{try{self.postMessage({data:build(e.data)})}catch(err){self.postMessage({error:err.message})}};