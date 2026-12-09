/* Read only the public LIVE feed, in an opaque sandbox with no access to ROYAL data. */
(()=>{
  const counts=[1,1,2,6,4,6,3,4], widths=[5,5,5,5,4,4,3,2];
  const hosts=['server-live20.minhngoc.net.vn','server-live21.minhngoc.net.vn'];
  const formatter=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'});
  function parse(raw,day){
    const ts=Number(raw?.ntime);
    if(!Number.isSafeInteger(ts)||ts<1000000000||ts>=10000000000||formatter.format(new Date(ts*1000))!==day)
      return null;
    const stations=String(raw.tinh??'').split(',').map(s=>s.trim()).filter(s=>/^\d+$/.test(s));
    if(stations.length!==1)return null;
    const table=raw.kq?.[stations[0]];
    if(!table)return null;
    const partial=counts.map((n,i)=>Array.from({length:n},(_,j)=>{
      const v=Array.isArray(table[i])?table[i][j]:j===0?table[i]:null;
      const s=typeof v==='string'?v.trim():'';
      return new RegExp('^\\d{'+widths[i]+'}$').test(s)?s:null;
    }));
    return partial.flat().some(Boolean)?partial:null;
  }
  function relay(host){
    return new Promise((resolve,reject)=>{
      const frame=document.createElement('iframe');
      frame.hidden=true;
      frame.setAttribute('sandbox','allow-scripts');
      frame.setAttribute('referrerpolicy','no-referrer');
      const key=crypto.randomUUID?.()??String(Math.random());
      const src='https://'+host+'/xstt/js_m2.js?_='+Date.now();
      const csp="default-src 'none'; script-src 'unsafe-inline' https://"+host+"; base-uri 'none'; form-action 'none'";
      let timer;
      function finish(value,error){
        clearTimeout(timer);
        window.removeEventListener('message',accept);
        frame.remove();
        error?reject(error):resolve(value);
      }
      function accept(event){
        if(event.source!==frame.contentWindow||event.origin!=='null'||event.data?.key!==key)return;
        finish(event.data.value,event.data.failed?Error('Minh Ngọc không phản hồi'):null);
      }
      window.addEventListener('message',accept);
      timer=setTimeout(()=>finish(null,Error('Minh Ngọc quá thời gian')),4000);
      frame.srcdoc='<meta http-equiv="Content-Security-Policy" content="'+csp+'">'+
        '<script>var kqxs={}; const report=(failed)=>parent.postMessage({key:'+JSON.stringify(key)+',failed,value:kqxs.mb||null},"*");<\/script>'+
        '<script referrerpolicy="no-referrer" src="'+src+'" onload="report(false)" onerror="report(true)"><\/script>';
      document.body.append(frame);
    });
  }
  window.royalMinhNgoc={
    parse,
    async read(day){
      let reached=false;
      for(const host of hosts){
        try{
          const raw=await relay(host),partial=parse(raw,day);
          if(partial)return {partial,name:'Minh Ngọc'};
          reached ||= raw?.run===0;
        }catch{}
      }
      if(reached)return {partial:null,name:'Minh Ngọc'};
      throw Error('Nguồn Minh Ngọc chưa có dữ liệu đúng kỳ');
    }
  };
})();
