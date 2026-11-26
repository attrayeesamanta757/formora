
const F=(id,label,type,o={})=>({id,label,type,...o});
const PERSONAL=[F('fullName','Full name','text',{required:1,rule:'name',profile:1,hint:"Letters, spaces, . - ' only."}),
 F('email','Email address','email',{required:1,rule:'email',profile:1,hint:'Example: aarav.demo@example.com'}),
 F('phone','Mobile number','tel',{required:1,rule:'phone',profile:1,hint:'10 digits starting with 6, 7, 8 or 9 (no +91).'}),
 F('dob','Date of birth','date',{required:1,rule:'dob',profile:1,hint:'Applicants must be 15–60 years old.'}),
 F('city','City','text',{required:1,rule:'name',profile:1})];
const TEMPLATES={
 admission:{title:'College admission',desc:'Undergraduate programme application.',steps:[
  {title:'Personal',fields:PERSONAL},
  {title:'Academics',fields:[F('level','Current education level','select',{required:1,options:['Class 12','Graduate']}),
   F('pct12','Class 12 percentage','number',{required:1,min:33,max:100,hint:'Between 33 and 100.',showIf:{id:'level',is:'Class 12'}}),
   F('cgpa','Graduation CGPA','number',{required:1,min:0,max:10,hint:'Scale of 10.',showIf:{id:'level',is:'Graduate'}})]},
  {title:'Programme',fields:[F('course','Preferred course','select',{required:1,options:['B.Tech CSE','BBA','B.A. Journalism','B.Sc. Data Science']}),
   F('statement','Why this course?','textarea',{required:1,minLen:30,maxLen:400,hint:'30–400 characters.'})]}]},
 scholarship:{title:'Scholarship application',desc:'Merit-cum-means demo scholarship.',steps:[
  {title:'Personal',fields:PERSONAL},
  {title:'Eligibility',fields:[F('income','Annual family income (₹)','number',{required:1,min:0,max:10000000,hint:'Approximate figure is fine.'}),
   F('marks','Last exam percentage','number',{required:1,min:0,max:100}),
   F('category','Category','select',{required:1,options:['General','OBC','SC','ST','EWS']})]},
  {title:'Statement',fields:[F('reason','Why do you need this scholarship?','textarea',{required:1,minLen:50,maxLen:500,hint:'50–500 characters.'})]}]},
 internship:{title:'Internship / job application',desc:'Entry-level role application.',steps:[
  {title:'Personal',fields:PERSONAL},
  {title:'Experience',fields:[F('exp','Experience','select',{required:1,options:['Fresher','Experienced']}),
   F('company','Last company','text',{required:1,minLen:2,maxLen:60,showIf:{id:'exp',is:'Experienced'}}),
   F('years','Years of experience','number',{required:1,min:0.5,max:40,showIf:{id:'exp',is:'Experienced'}}),
   F('cgpa2','CGPA','number',{required:1,min:0,max:10,hint:'Scale of 10.'})]},
  {title:'Availability',fields:[F('role','Role','select',{required:1,options:['Frontend Intern','Data Analyst Intern','Content Intern']}),
   F('start','Available from','date',{required:1,rule:'date'}),
   F('end','Available until','date',{required:1,rule:'date',after:'start',hint:'Must be after the start date.'})]}]}};