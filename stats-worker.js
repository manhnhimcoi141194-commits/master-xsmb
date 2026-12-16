/* U10: run the original statistical engines off the UI thread. */
var module={exports:null};
importScripts('./le-engine.js?v=1');
const computeLE=module.exports;
module.exports=null;
importScripts('./pa-top.js?v=6930u10');
const computePA=module.exports;
self.onmessage=({data:{id,all}})=>{
 try { const le=computeLE(all), pa=computePA(all); self.postMessage({id,le,pa}); }
 catch(error){self.postMessage({id,error:String(error?.message||error)});}
};
