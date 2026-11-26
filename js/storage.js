const Store={
 get(k,d=null){try{const r=localStorage.getItem('formora:'+k);if(r===null)return d;const v=JSON.parse(r);return v&&typeof v==='object'?v:d}catch(e){return d}},
 set(k,v){try{localStorage.setItem('formora:'+k,JSON.stringify(v));return true}catch(e){return false}},
 del(k){try{localStorage.removeItem('formora:'+k)}catch(e){}},
 clearAll(){try{Object.keys(localStorage).filter(k=>k.startsWith('formora:')).forEach(k=>localStorage.removeItem(k))}catch(e){}},
 // Keep only string values so tampered data cannot inject objects.
 clean(o){const r={};if(o&&typeof o==='object')for(const[k,v]of Object.entries(o))if(typeof v==='string')r[k]=v.slice(0,600);return r}
};