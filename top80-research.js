/* ROYAL U24.88 · Frozen research V1/V24A. No changes to TOP or APP formulas. */
(function(root){
'use strict';
const rank=Array.from({length:100},(_,i)=>i), fmt=n=>String(n).padStart(2,'0');
const next=d=>new Date(Date.parse(d+'T00:00:00Z')+86400000).toISOString().slice(0,10);
const valid=r=>Array.isArray(r)&&r.length===28&&/^\d{4}-\d{2}-\d{2}$/.test(r[0])&&r.slice(1).every((x,i)=>typeof x==='string'&&/^\d+$/.test(x)&&x.length===(i<10?5:i<20?4:i<23?3:2));
const shadow=s=>s+[...s].map(x=>(+x+5)%10).join('');
const positions=o=>{let p=Array(100);o.forEach((x,i)=>p[x]=i);return p};
function features(r){
 const X=[r[15][1],r[15][3],r[18][3],r[20][3]],Y=[r[9][4],r[6][1]],C=X.concat(r[21][1],r[21][2],Y),D=shadow(r[1]),H=shadow(r[20]),N=shadow(r[2].slice(-2)+r[4].slice(-2)),G6=r.slice(21,24).join(''),G7=r.slice(24,28).join('');
 const groups=[C,D,H,G6,shadow(r[11]),shadow(r[12]),shadow(r[14]),G7,N],t6=r.slice(21,24).map(x=>x.slice(-1)).join(''),t7=r.slice(24,28).map(x=>x.slice(-1)).join(''),db=r[1].slice(-2);
 const hit=(n,s)=>s.includes(n[0])||s.includes(n[1]),cnt=(n,s)=>+s.includes(n[0]) + +s.includes(n[1]);
 const zz=rank.map(x=>C.filter(v=>fmt(x).includes(v)).length),M=Math.max(...zz);
 const a=rank.map((x,i)=>{let n=fmt(x),k=hit(n,C)&&hit(n,D)&&hit(n,C.filter(v=>N.includes(v))),p4=k&&X.includes(n[0])&&Y.includes(n[1]),p3=k&&(p4||X.includes(n[1])&&Y.includes(n[0])),P=groups.reduce((v,s)=>v+ +hit(n,s),0),sc=+(zz[i]/M+(cnt(n,G6)+cnt(n,G7)+ +hit(n,D)+ +hit(n,H)+ +p3+ +p4)/2).toFixed(10),e1=cnt(n,G6)===2&&cnt(n,G7)===2,e2=!e1&&p4,e3=!e1&&!e2&&p3,ex=[e1,e2,e3],b=ex.map(e=>e&&P>=8&&sc>3.5),pair=t6.includes(n[0])&&t7.includes(n[1])||t6.includes(n[1])&&t7.includes(n[0]),strong=[...n].every(v=>(+t6.includes(v)+ +t7.includes(v)+ +db.includes(v))>=2);return {x,P,sc,ex,b,pair:+pair,strong:+strong}});
 a.sort((x,y)=>y.P-x.P||y.sc-x.sc||x.x-y.x);return a;
}
function solve(A,b){A=A.map((r,i)=>r.slice().concat(b[i]));const n=b.length;for(let i=0;i<n;i++){let k=i;for(let j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[k][i]))k=j;[A[i],A[k]]=[A[k],A[i]];let d=A[i][i];if(Math.abs(d)<1e-12)throw Error('Singular matrix');for(let j=i;j<=n;j++)A[i][j]/=d;for(let k=0;k<n;k++)if(k!==i){let s=A[k][i];for(let j=i;j<=n;j++)A[k][j]-=s*A[i][j]}}return A.map(r=>r[n])}
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function fit(history){
 function fg(w,needH){let loss=2*dot(w,w),grad=w.map(x=>4*x),H=w.map((_,i)=>w.map((_,j)=>i===j?4:0));
  for(let q of history){let x=q.X,y=q.R,z=x.map(v=>dot(v,w)),m=Math.max(...z),e=z.map(v=>Math.exp(v-m)),den=e.reduce((s,v)=>s+v,0),u=[0,0,0];loss+=m+Math.log(den)-z[y];
   for(let k=0;k<100;k++){let p=e[k]/den,v=x[k];for(let a=0;a<3;a++){u[a]+=p*v[a];if(needH)for(let b=0;b<3;b++)H[a][b]+=p*v[a]*v[b]}}
   for(let a=0;a<3;a++){grad[a]+=u[a]-x[y][a];if(needH)for(let b=0;b<3;b++)H[a][b]-=u[a]*u[b]}
  }return {loss,grad,H};
 }
 function optimize(active){let w=[0,0,0];for(let n=0;n<35;n++){let q=fg(w,true),g=active.map(i=>q.grad[i]);if(Math.max(...g.map(Math.abs))<1e-8)break;let delta=solve(active.map(i=>active.map(j=>q.H[i][j])),g),step=1,trial;while(step>1e-7){trial=w.slice();active.forEach((i,j)=>trial[i]-=step*delta[j]);if(fg(trial,false).loss<=q.loss+1e-11)break;step*=.5}w=trial;if(Math.max(...delta.map(Math.abs))*step<1e-9)break}return w}
 let w=optimize([0,1,2]);if(w[0]<0)w=optimize([1,2]);return w;
}
function makeRows(input,end){
 const sorted=[...new Map(input.filter(r=>valid(r)&&(!end||r[0]<=end)).map(r=>[r[0],r])).values()].sort((a,b)=>a[0].localeCompare(b[0])).slice(-260);
 const qs=[];
 for(let i=0;i<sorted.length;i++){let source=sorted[i],target=next(source[0]),actual=sorted[i+1];if(actual&&actual[0]!==target)continue;let a=features(source),A=a.map(v=>v.x),R=actual?A.indexOf(+actual[1].slice(-2)):-1,sz=[0,1,2].map(k=>a.reduce((v,n)=>v+ +n.b[k],0)/100),k=-1;
  if(qs.length>=30){let past=qs.slice(-30),z=sz.map((s,j)=>s>0?past.reduce((v,q)=>v+ +q.a[q.R].b[j]-q.sz[j],0)/Math.sqrt(1+past.reduce((v,q)=>v+q.sz[j]*(1-q.sz[j]),0)):-100),j=z.indexOf(Math.max(...z));if(z[j]>=1.5)k=j}
  let o=rank.slice();if(k>=0){let elite=a.map(v=>v.b[k]);o.sort((x,y)=>+elite[y]- +elite[x]||x-y);let pos=positions(o),ext=a.map((v,j)=>v.ex[k]&&v.P>=7&&!elite[j]&&pos[j]>=10);o.sort((x,y)=>+(pos[y]<10)- +(pos[x]<10)||+elite[y]- +elite[x]||(pos[x]-10* +ext[x])-(pos[y]-10* +ext[y])||pos[x]-pos[y])}
  let bp=positions(o),X=a.map((v,j)=>[(99-bp[j])/99,v.pair,v.strong]);qs.push({target,source:source[0],a,A,R,sz,o,bp,X});
 }
 return qs;
}
function calculate(input,end,days=90){
 const q=makeRows(input,end),out=[];
 for(let i=90;i<q.length;i++){let v=q[i],w=fit(q.slice(i-60,i)),z=v.X.map(x=>dot(x,w));
 // Preserve exact V11 ordering within top10, as in frozen Python.
 let o20=rank.slice().sort((x,y)=>+(v.bp[y]<10)- +(v.bp[x]<10)||z[y]-z[x]||v.bp[x]-v.bp[y]);o20.splice(0,10,...v.o.slice(0,10));let p20=positions(o20);
 let risk=rank.map(j=>[j,v.bp[j],p20[j]].reduce((s,p)=>s+ +(p>=80)+ +(p>=90)+ +(p>=95),0)),mean=rank.map(j=>j+v.bp[j]+p20[j]),o24=rank.slice().sort((x,y)=>risk[x]-risk[y]||mean[x]-mean[y]||x-y),V1=v.A.slice(),V24A=o24.map(j=>v.A[j]),r1=v.R>=0?v.R+1:null,r24=v.R>=0?o24.indexOf(v.R)+1:null,changed=V24A.slice(0,80).filter(n=>!V1.slice(0,80).includes(n)).length;
 out.push({target:v.target,source:v.source,db:v.R>=0?fmt(v.A[v.R]):null,V1,V24A,r1,r24,changed});
 }
 return {history:out.filter(x=>x.db!==null).slice(-days),pending:out.find(x=>x.db===null)||null};
}
root.RoyalTop80Research={calculate,valid};if(typeof module!=='undefined')module.exports=root.RoyalTop80Research;
})(typeof window==='undefined'?globalThis:window);
