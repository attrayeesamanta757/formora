const RX={name:/^[A-Za-z][A-Za-z .'-]{1,59}$/,email:/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/,phone:/^[6-9]\d{9}$/,url:/^https?:\/\/[^\s.]+\.[^\s]{2,}$/i};
const isVisible=(f,v)=>!f.showIf||v[f.showIf.id]===f.showIf.is;
// Real-date check: parse YYYY-MM-DD as UTC and compare back, so 2026-02-31 is rejected.
function parseDate(s){const d=new Date(s);return isNaN(d)||d.toISOString().slice(0,10)!==s?null:d}
// Returns an error string or '' (valid). Hidden conditional fields are never validated.
function validateField(f,v){
 if(!isVisible(f,v))return'';
 const x=String(v[f.id]??'').trim();
 if(!x)return f.required?`${f.label} is required.`:'';
 if(f.rule==='name'&&!RX.name.test(x))return"Use 2–60 letters; spaces, . - ' allowed. No digits.";
 if(f.rule==='email'&&!RX.email.test(x))return'Enter a valid email like name@example.com.';
 if(f.rule==='phone'&&!RX.phone.test(x))return'Enter a 10-digit Indian mobile number starting with 6–9.';
 if(f.rule==='url'&&!RX.url.test(x))return'Enter a full link starting with https://.';
 if(f.type==='date'||f.rule==='dob'){const d=parseDate(x);if(!d)return'Enter a real date as YYYY-MM-DD, like 2005-04-12.';
  if(f.rule==='dob'){const now=new Date();if(d>now)return'Date of birth cannot be in the future.';
   const age=(now-d)/31557600000;if(age<15||age>60)return'Age must be between 15 and 60 years.'}
  if(f.after){const o=parseDate(String(v[f.after]||''));if(o&&d<=o)return'This date must be after the start date.'}}
 if(f.type==='number'){const n=Number(x);if(!isFinite(n))return'Enter a number.';
  if((f.min!=null&&n<f.min)||(f.max!=null&&n>f.max))return`Enter a value between ${f.min} and ${f.max}.`}
 if(f.minLen&&x.length<f.minLen)return`Write at least ${f.minLen} characters (now ${x.length}).`;
 if(f.maxLen&&x.length>f.maxLen)return`Keep it under ${f.maxLen} characters.`;
 if(f.type==='select'&&f.options&&!f.options.includes(x))return'Choose one of the listed options.';
 return'';
}
const allFields=t=>t.steps.flatMap(s=>s.fields);
const stepIssues=(s,v)=>s.fields.map(f=>({f,msg:validateField(f,v)})).filter(i=>i.msg);
// Progress = valid required visible fields / required visible fields.
function completion(t,v){const r=allFields(t).filter(f=>f.required&&isVisible(f,v));
 const ok=r.filter(f=>!validateField(f,v)).length;return{done:ok,total:r.length,pct:r.length?Math.round(ok/r.length*100):0}}