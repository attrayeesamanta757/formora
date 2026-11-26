
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a)){if(n==='class')e.className=v;else if(n.startsWith('on'))e.addEventListener(n.slice(2),v);else if(v!==false&&v!=null)e.setAttribute(n,v)}e.append(...k.filter(x=>x!=null));return e};
const announce=m=>{const l=document.getElementById('live');l.textContent='';setTimeout(()=>l.textContent=m,50)};
function renderField(f,val){
 const id='f-'+f.id;let c;
 if(f.type==='select')c=h('select',{id},h('option',{value:''},'Select…'),...f.options.map(o=>h('option',{value:o},o)));
 else if(f.type==='textarea')c=h('textarea',{id,rows:4});
 else c=h('input',{id,type:f.type,step:f.type==='number'?'any':null,autocomplete:'off'});
 c.value=val||'';c.dataset.f=f.id;c.setAttribute('aria-describedby',id+'-h '+id+'-e');
 if(f.required)c.setAttribute('aria-required','true');
 return h('div',{class:'field',id:id+'-w'},h('label',{for:id},f.label,f.required?h('span',{class:'req','aria-hidden':'true'},' *'):' (optional)'),c,
  h('p',{class:'hint',id:id+'-h'},f.hint||''),h('p',{class:'error',id:id+'-e'}))}
function setError(f,msg,touched){
 const w=document.getElementById('f-'+f.id+'-w');if(!w)return;
 w.querySelector('.error').textContent=msg;w.querySelector('[data-f]').setAttribute('aria-invalid',msg?'true':'false');
 w.classList.toggle('bad',!!msg);w.classList.toggle('good',!msg&&!!touched)}