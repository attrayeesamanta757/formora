// Form Guide: rule-based keyword matcher. Turns pasted question lines into a validated practice form.
// Algorithm: for each line, skip sensitive topics; otherwise the FIRST matching rule decides the field type.
const SENSITIVE=/aadha?a?r|\bpan\b|bank|account\s*(no|number)|ifsc|password|\botp\b|\bcvv\b|card\s*number/i;
const GUIDE_RULES=[
 [/e-?mail/i,'Email',{type:'email',rule:'email',profile:1,pk:'email',hint:'Format: name@example.com.'}],
 [/mobile|phone|whatsapp|contact\s*(no|number)/i,'Mobile number',{type:'tel',rule:'phone',profile:1,pk:'phone',hint:'10 digits starting with 6-9.'}],
 [/date of birth|\bdob\b|birth\s*date/i,'Date of birth',{type:'text',rule:'dob',profile:1,pk:'dob',hint:'Type as YYYY-MM-DD.'}],
 [/cgpa|\bgpa\b/i,'CGPA',{type:'number',min:0,max:10,hint:'Between 0 and 10.'}],
 [/percent|%|\bmarks\b/i,'Percentage',{type:'number',min:0,max:100,hint:'Between 0 and 100.'}],
 [/year/i,'Year',{type:'number',min:1990,max:2035,hint:'Four-digit year.'}],
 [/linkedin|github|portfolio|website|\burl\b|\blink\b/i,'Web link',{type:'text',rule:'url',hint:'Start with https://.'}],
 [/\bdate\b|deadline/i,'Date',{type:'date',rule:'date',hint:'Pick or type a real date.'}],
 [/why|describe|explain|statement|about yourself|experience|reason/i,'Long answer',{type:'textarea',minLen:20,maxLen:1000,hint:'Write at least 20 characters.'}],
 [/(full|candidate|student|your)\s*name/i,'Full name',{type:'text',rule:'name',profile:1,pk:'fullName',hint:'Letters only.'}],
 [/(first|last|father|mother|guardian)\s*name|^name$/i,'Name',{type:'text',rule:'name',hint:'Letters only.'}],
 [/\bcity\b|\btown\b/i,'City',{type:'text',rule:'name',profile:1,pk:'city',hint:'Letters only.'}]
];
const safeLink=l=>{try{const u=new URL(String(l||'').trim());return /^https?:$/.test(u.protocol)?u.href:''}catch(e){return''}};
function buildGuide(g){
 const skipped=[],fields=[];
 String(g.questions||'').split('\n').map(s=>s.replace(/\*/g,'').trim()).filter(Boolean).slice(0,40).forEach((q,i)=>{
  const label=q.slice(0,120).replace(/\s*\(optional\)\s*/i,'');
  if(SENSITIVE.test(q)){skipped.push(label);return}
  const hit=GUIDE_RULES.find(r=>r[0].test(q));
  const kind=hit?hit[1]:'Text',base=hit?hit[2]:{type:'text',maxLen:200,hint:'Short text answer.'};
  fields.push(F('q'+(i+1),label,base.type,{...base,required:/optional/i.test(q)?0:1,hint:`Detected as ${kind}. ${base.hint}`}));
 });
 const steps=[];for(let i=0;i<fields.length;i+=6)steps.push({title:'Part '+(steps.length+1),fields:fields.slice(i,i+6)});
 return{tpl:{title:'Custom: '+(String(g.title||'').trim().slice(0,60)||'your form'),desc:'Practice version built from your pasted questions.',link:safeLink(g.link),steps},skipped};
}