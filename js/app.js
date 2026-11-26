const $=s=>document.querySelector(s);
const S={t:null,id:null,step:0,v:{}};
const fmt=s=>new Date(s).toLocaleString();
const toast=m=>{const e=$('#toast');if(e)e.textContent=m;announce(m)};
// Mistake Coach: tip text per error category (real counts are stored in localStorage under "mistakes").
const TIPS={required:['Missing required fields','Fill every starred field before pressing Next.'],email:['Email format','Check the @ sign and an ending such as .com or .in.'],phone:['Mobile number','Use exactly 10 digits starting with 6, 7, 8 or 9, with no +91.'],dob:['Date of birth','Type YYYY-MM-DD and double-check the year.'],name:['Names and cities','Use letters only; no digits or symbols.'],date:['Dates','Dates must be real and in the right order.'],number:['Numbers and ranges','Keep marks, CGPA and years inside the allowed range.'],url:['Web links','Links must start with https://.'],text:['Text length','Check the length limits.'],textarea:['Long answers','Write at least the minimum length asked.'],select:['Dropdowns','Choose one of the listed options.']};
const mistakeKey=(f,msg)=>msg.endsWith('is required.')?'required':(f.rule||f.type||'text');
function logMistakes(bad){const m=Store.get('mistakes',{});bad.forEach(i=>{const k=mistakeKey(i.f,i.msg);m[k]=(Number.isFinite(m[k])?m[k]:0)+1});Store.set('mistakes',m)}
// Form Guide: rebuild the saved custom template (if any) from stored questions.
function loadGuide(){delete TEMPLATES.custom;const g=Store.get('guide');
 if(g&&typeof g.questions==='string'){const r=buildGuide({title:String(g.title||''),link:g.link,questions:g.questions});
  if(r.tpl.steps.length){TEMPLATES.custom=r.tpl;return r}}return null}
function route(){
 const [,p,arg]=(location.hash||'#/home').split('/');const view=['home','templates','guide','fill','dashboard','profile'].includes(p)?p:'home';
 document.querySelectorAll('[data-view]').forEach(s=>s.hidden=s.dataset.view!==view);
 if(view==='templates')renderTemplates();
 if(view==='guide')renderGuide();
 if(view==='dashboard')renderDash();
 if(view==='profile')renderProfile();
 if(view==='fill'){if(TEMPLATES[arg]){if(S.id!==arg)openTemplate(arg);renderWizard()}else location.hash='#/templates'}
 window.scrollTo(0,0)}
function renderTemplates(){$('#tpl-list').replaceChildren(...Object.entries(TEMPLATES).map(([id,t])=>{
 const d=Store.get('draft:'+id);return h('article',{class:'card'},h('h3',{},t.title),h('p',{},t.desc),h('p',{class:'hint'},d?'Draft saved '+fmt(d.savedAt):'No draft yet'),
  h('a',{class:'btn small',href:'#/fill/'+id},d?'Resume draft':'Start'))}))}
function renderGuide(){
 const g=Store.get('guide',{});const box=$('#guide');
 const title=h('input',{id:'g-title',type:'text',maxlength:'60',placeholder:'e.g. Campus placement form'});title.value=typeof g.title==='string'?g.title:'';
 const link=h('input',{id:'g-link',type:'text',placeholder:'https://forms.gle/...'});link.value=typeof g.link==='string'?g.link:'';
 const qs=h('textarea',{id:'g-q',rows:10,placeholder:'Full Name *\nEmail ID *\nWhatsApp Number *\nCGPA *\nLinkedIn Profile (optional)'});qs.value=typeof g.questions==='string'?g.questions:'';
 const msg=h('p',{class:'error',id:'g-msg'}),out=h('div',{id:'g-out'});
 const wrap=(l,c)=>h('div',{class:'field'},h('label',{},l),c);
 const show=r=>{if(!r){out.replaceChildren();return}
  out.replaceChildren(h('h2',{},`${allFields(r.tpl).length} question(s) understood`),
   h('ul',{class:'coach'},...allFields(r.tpl).map(f=>h('li',{},f.label+' → ',h('span',{class:'chip'},f.hint.split('.')[0].replace('Detected as ',''))))),
   r.skipped.length?h('div',{class:'card'},h('h3',{class:'issue'},'Skipped for your safety'),h('p',{},'These look sensitive, so Formora does not collect them. Enter them only on the official form: '+r.skipped.join('; '))):null,
   h('div',{class:'row'},h('a',{class:'btn',href:'#/fill/custom'},'Start guided filling')))};
 box.replaceChildren(wrap('Form title (optional)',title),wrap('Link to the real form (optional)',link),wrap('Questions, one per line (add "(optional)" for optional ones)',qs),msg,
  h('div',{class:'row'},h('button',{class:'btn',type:'button',onclick:()=>{
   const q=qs.value.trim(),l=link.value.trim();
   if(!q){msg.textContent='Paste at least one question.';return}
   if(l&&!safeLink(l)){msg.textContent='The link must start with http:// or https://.';return}
   Store.set('guide',{title:title.value.trim().slice(0,60),link:l,questions:q.slice(0,6000)});
   const r=loadGuide();S.id=null;
   if(!r){msg.textContent='Nothing could be built. Add some questions, and avoid sensitive topics.';show(null);return}
   msg.textContent='';show(r);announce('Guide built.')}},'Build my guide'),
   h('button',{class:'btn ghost',type:'button',onclick:()=>{Store.del('guide');Store.del('draft:custom');loadGuide();S.id=null;renderGuide();announce('Guide deleted.')}},'Delete guide')),out);
 if(TEMPLATES.custom)show(loadGuide())}
function openTemplate(id){const d=Store.get('draft:'+id);S.id=id;S.t=TEMPLATES[id];S.v=d?Store.clean(d.values):{};
 S.step=d&&Number.isInteger(d.step)?Math.min(Math.max(d.step,0),S.t.steps.length):0}
const saveDraft=()=>Store.set('draft:'+S.id,{values:S.v,step:S.step,savedAt:Date.now()});
function progressBlock(){const c=completion(S.t,S.v);
 return h('div',{},h('div',{class:'bar',role:'progressbar','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':c.pct,'aria-label':'Completion'},h('span',{style:'width:'+c.pct+'%'})),
  h('p',{class:'hint',id:'prog'},`${c.done} of ${c.total} required fields complete (${c.pct}%)`))}
function renderWizard(){
 const t=S.t,w=$('#wizard'),review=S.step>=t.steps.length;
 const stepper=h('ol',{class:'stepper'},...t.steps.map((s,i)=>h('li',{class:i===S.step?'on':'','aria-current':i===S.step?'step':null},`${i+1}. ${s.title}`)),h('li',{class:review?'on':''},'Review'));
 const head=[h('h1',{},t.title),t.link?h('p',{},h('a',{class:'btn small ghost',href:t.link,target:'_blank',rel:'noopener noreferrer'},'Open the real form ↗')):null,stepper,progressBlock()].filter(Boolean);
 if(review)return w.replaceChildren(...head,renderReview());
 const st=t.steps[S.step];
 const form=h('form',{novalidate:'',onsubmit:e=>e.preventDefault()},h('h2',{},st.title),...st.fields.filter(f=>isVisible(f,S.v)).map(f=>renderField(f,S.v[f.id])));
 form.addEventListener('input',onInput);
 form.addEventListener('focusout',e=>{const f=fieldOf(e.target);if(f)setError(f,validateField(f,S.v),true)});
 const nav=h('div',{class:'row'},S.step>0?h('button',{class:'btn ghost',type:'button',onclick:()=>go(-1)},'Back'):null,
  st.fields.some(f=>f.profile)?h('button',{class:'btn ghost',type:'button',onclick:autofill},'Autofill from saved profile'):null,h('span',{class:'spacer'}),
  h('button',{class:'btn ghost',type:'button',onclick:()=>{saveDraft();toast('Draft saved in this browser.')}},'Save draft'),
  h('button',{class:'btn ghost',type:'button',onclick:resetForm},'Reset'),
  h('button',{class:'btn',type:'button',onclick:()=>go(1)},S.step===t.steps.length-1?'Review':'Next'));
 w.replaceChildren(...head,form,nav,h('p',{class:'hint',id:'toast'}))}
const fieldOf=el=>el&&el.dataset&&el.dataset.f?allFields(S.t).find(f=>f.id===el.dataset.f):null;
function onInput(e){const f=fieldOf(e.target);if(!f)return;S.v[f.id]=e.target.value;
 const msg=validateField(f,S.v);setError(f,msg,true);if(msg)announce(msg);
 // cross-field: re-check fields that compare against this one (end date after start date)
 allFields(S.t).filter(g=>g.after===f.id&&S.v[g.id]).forEach(g=>setError(g,validateField(g,S.v),true));
 const c=completion(S.t,S.v);$('#prog').textContent=`${c.done} of ${c.total} required fields complete (${c.pct}%)`;
 $('.bar span').style.width=c.pct+'%';$('.bar').setAttribute('aria-valuenow',c.pct);
 // conditional questions: if other fields depend on this select, redraw the step and restore focus
 if(e.target.tagName==='SELECT'&&S.t.steps[S.step].fields.some(g=>g.showIf&&g.showIf.id===f.id)){renderWizard();$('#f-'+f.id).focus()}}
function go(d){
 if(d>0){const bad=stepIssues(S.t.steps[S.step],S.v);
  if(bad.length){logMistakes(bad);bad.forEach(i=>setError(i.f,i.msg,true));$('#f-'+bad[0].f.id).focus();announce(`${bad.length} field(s) need attention. ${bad[0].msg}`);return}}
 S.step+=d;saveDraft();renderWizard();window.scrollTo(0,0)}
function copyAnswers(){
 const lines=S.t.steps.flatMap(s=>s.fields.filter(f=>isVisible(f,S.v)).map(f=>`${f.label}: ${S.v[f.id]||'-'}`)).join('\n');
 (navigator.clipboard?navigator.clipboard.writeText(lines):Promise.reject()).then(
  ()=>toast('Verified answers copied. Paste them into the real form.'),()=>toast('Copy failed. Select the answers on this page and copy them manually.'))}
function renderReview(){
 const issues=S.t.steps.flatMap((s,i)=>stepIssues(s,S.v).map(x=>({...x,i})));
 const box=h('div',{},h('h2',{},'Final review'));
 box.append(issues.length?h('div',{class:'card'},h('h3',{class:'issue'},`${issues.length} issue(s) to fix`),h('ul',{},...issues.map(x=>h('li',{},x.msg+' ',h('button',{class:'btn small ghost',type:'button',onclick:()=>{S.step=x.i;renderWizard()}},'Fix'))))):h('p',{class:'ok'},'✓ All required fields are valid.'));
 S.t.steps.forEach(s=>box.append(h('h3',{},s.title),h('dl',{},...s.fields.filter(f=>isVisible(f,S.v)).flatMap(f=>[h('dt',{},f.label),h('dd',{},S.v[f.id]||'—')]))));
 box.append(h('div',{class:'row'},h('button',{class:'btn ghost',type:'button',onclick:()=>go(-1)},'Back'),h('span',{class:'spacer'}),
  h('button',{class:'btn ghost',type:'button',disabled:issues.length?'':null,onclick:copyAnswers},'Copy verified answers'),
  h('button',{class:'btn ghost',type:'button',onclick:()=>window.print()},'Print / save PDF'),
  h('button',{class:'btn',type:'button',disabled:issues.length?'':null,onclick:submit},'Submit (demo)')),h('p',{class:'hint',id:'toast'}));
 return box}
function submit(){const log=Store.get('submitted',{});log[S.id]={count:(log[S.id]?.count||0)+1,at:Date.now()};Store.set('submitted',log);Store.del('draft:'+S.id);
 $('#wizard').replaceChildren(h('div',{class:'card'},h('h1',{},'Demo submission complete'),h('p',{},'This is a demonstration only. No information was sent to any university, employer or government portal.'),h('a',{class:'btn',href:'#/dashboard'},'View dashboard')));
 announce('Demo submission complete.');S.id=null}
function resetForm(){if(!confirm('Clear all answers in this form?'))return;S.v={};S.step=0;Store.del('draft:'+S.id);renderWizard();announce('Form reset.')}
function autofill(){const p=Store.clean(Store.get('profile'));if(!Object.keys(p).length){toast('No saved profile yet. Create one on the Profile page.');return}
 let n=0;S.t.steps[S.step].fields.filter(f=>f.profile&&p[f.pk||f.id]).forEach(f=>{S.v[f.id]=p[f.pk||f.id];n++});renderWizard();toast(`Autofilled ${n} field(s) from your saved profile.`)}
function renderProfile(){const p=Store.clean(Store.get('profile',{}));const form=$('#profile-form');
 form.replaceChildren(...PERSONAL.map(f=>renderField(f,p[f.id])),h('div',{class:'row'},h('button',{class:'btn',type:'button',onclick:()=>{
  const v={};let bad=0;PERSONAL.forEach(f=>{v[f.id]=form.querySelector('#f-'+f.id).value.trim();const m=v[f.id]?validateField(f,v):'';if(m)bad++;setError(f,m,true)});
  if(!bad){Store.set('profile',v);$('#profile-msg').textContent='Profile saved locally.';announce('Profile saved.')}}},'Save profile'),
  h('button',{class:'btn ghost',type:'button',onclick:()=>{Store.del('profile');renderProfile()}},'Delete profile')),h('p',{id:'profile-msg',class:'ok'}))}
function renderDash(){const box=$('#dash');const sub=Store.get('submitted',{});
 const rows=Object.entries(TEMPLATES).map(([id,t])=>{const d=Store.get('draft:'+id);const c=d?completion(t,Store.clean(d.values)):null;
  return h('article',{class:'card'},h('h3',{},t.title),h('p',{},d?`Draft saved ${fmt(d.savedAt)} · ${c.pct}% complete`:'No draft'),h('p',{},`Demo submissions: ${sub[id]?.count||0}`),h('a',{class:'btn small',href:'#/fill/'+id},d?'Resume':'Start'))});
 const any=Object.keys(TEMPLATES).some(id=>Store.get('draft:'+id)||sub[id]);
 const m=Store.get('mistakes',{});const top=Object.entries(m).filter(([k,n])=>TIPS[k]&&Number.isFinite(n)).sort((a,b)=>b[1]-a[1]).slice(0,3);
 const coach=h('div',{class:'card coach'},h('h3',{},'Mistake Coach'),top.length?h('ul',{},...top.map(([k,n])=>h('li',{},h('strong',{},`${TIPS[k][0]}: ${n} time(s). `),TIPS[k][1]))):h('p',{},'No mistakes recorded yet. When Next is blocked, Formora records the kind of error, only in this browser, and shows your most common ones here with tips.'));
 box.replaceChildren(any?h('div',{class:'grid3'},...rows):h('div',{class:'empty'},h('p',{},'Nothing here yet. Start a template and save a draft to see it here.'),h('a',{class:'btn',href:'#/templates'},'Start Filling')),
  h('div',{class:'row'},coach),h('p',{},`Saved profile: ${Store.get('profile')?'yes':'no'}`),h('button',{class:'btn danger',type:'button',onclick:()=>{if(confirm('Delete all Formora data from this browser?')){Store.clearAll();loadGuide();S.id=null;renderDash();announce('All stored data cleared.')}}},'Clear all stored data'))}
window.addEventListener('hashchange',route);loadGuide();route();