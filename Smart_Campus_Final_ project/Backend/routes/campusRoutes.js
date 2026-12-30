const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const admin = require('../middleware/authMiddleware');
const r = express.Router();
const {Schema} = mongoose;
const opts = {timestamps:true};
const clean = v => String(v ?? '').trim();
const norm = v => clean(v).toUpperCase();
const required = {type:String, required:true, trim:true};
const semester = {type:Number, required:true, min:1,max:8,validate:Number.isInteger};
const Student = mongoose.model('Student',new Schema({
  admissionNo:{...required,unique:true},name:required,branch:required,semester,
  section:String,email:String,cgpa:{type:Number,min:0,max:10},
  attendance:{type:Number,min:0,max:100},results:String,assignments:String,timetable:String,
  password:{type:String,required:true,select:false}
},opts));
const allocation = new Schema({branch:required,semester,section:required,subject:required},{_id:false});
const Teacher = mongoose.model('Teacher',new Schema({
  facultyId:{...required,unique:true},name:required,email:String,department:required,
  designation:String,cabin:String,photo:String,classes:[allocation],
  password:{type:String,required:true,select:false}
},opts));
const Content = mongoose.model('CampusContent',new Schema({
  kind:{type:String,enum:['faculty','campus','notices','calendar'],required:true},
  title:{...required,maxlength:200},details:{...required,maxlength:5000},date:String
},opts));
const AcademicPDF = mongoose.model('AcademicPDF',new Schema({
  kind:{type:String,enum:['assignments','timetable','results'],required:true},
  title:{...required,maxlength:200},branch:required,semester,section:required,
  teacher:{type:Schema.Types.ObjectId,ref:'Teacher',default:null},subject:String,
  deadline:Date,filename:String,data:{type:Buffer,required:true,select:false}
},opts));
const SubmissionSchema = new Schema({
  assignment:{type:Schema.Types.ObjectId,ref:'AcademicPDF',required:true},
  student:{type:Schema.Types.ObjectId,ref:'Student',required:true},
  filename:String,data:{type:Buffer,required:true,select:false},
  submittedAt:{type:Date,required:true},late:{type:Boolean,default:false}
},opts);
SubmissionSchema.index({assignment:1,student:1},{unique:true});
const Submission = mongoose.model('Submission',SubmissionSchema);
const SubjectRecordSchema = new Schema({
  student:{type:Schema.Types.ObjectId,ref:'Student',required:true},
  teacher:{type:Schema.Types.ObjectId,ref:'Teacher',required:true},
  subject:required,branch:required,semester,section:required,
  attendance:{type:Number,min:0,max:100},marks:{type:Number,min:0},maxMarks:{type:Number,min:1}
},opts);
SubjectRecordSchema.index({student:1,teacher:1,subject:1,semester:1},{unique:true});
const SubjectRecord = mongoose.model('SubjectRecord',SubjectRecordSchema);
const error=(res,message,status=400)=>res.status(status).json({message});
const fail=(res,e)=>error(res,e.code===11000?'Duplicate record':e.name==='ValidationError'?'Invalid fields. Check required values and ranges.':'Request could not be completed',e.code===11000?409:400);
const kinds=['faculty','campus','notices','calendar'];
const docKinds=['assignments','timetable','results'];
const fields=['admissionNo','name','branch','semester','section','email','cgpa','attendance','results','assignments','timetable'];
async function passwordHash(p){if(typeof p!=='string'||p.length<12||Buffer.byteLength(p)>72)throw Error('Password must be 12–72 bytes');return bcrypt.hash(p,12);}
async function studentData(body,create){
  const d={};for(const k of fields)if(body[k]!==undefined&&body[k]!=='')d[k]=typeof body[k]==='string'?clean(body[k]):body[k];
  if(d.branch)d.branch=norm(d.branch);if(d.section)d.section=norm(d.section);
  if(create||body.password)d.password=await passwordHash(body.password);return d;
}
function token(user,role){return jwt.sign({id:user.id,role},process.env.JWT_SECRET,{algorithm:'HS256',expiresIn:'1h'});}
function auth(model,role){return async(req,res,next)=>{try{
  const header=req.get('authorization')||'';if(!header.startsWith('Bearer '))throw Error();
  const t=jwt.verify(header.slice(7),process.env.JWT_SECRET,{algorithms:['HS256']});
  if(t.role!==role)return error(res,'Access denied',403);
  const u=await model.findById(t.id);if(!u)throw Error();req[role]=u;next();
}catch{return error(res,'Please log in again',401);}};}
const studentAuth=auth(Student,'student'),teacherAuth=auth(Teacher,'teacher');
const loginHits=new Map();
function throttle(req,res,next){const key=req.ip+'|'+req.path,now=Date.now();if(loginHits.size>10000)loginHits.clear();let v=loginHits.get(key);if(!v||v.until<now)v={count:0,until:now+60000};v.count++;loginHits.set(key,v);if(v.count>20)return error(res,'Too many attempts. Try again in one minute.',429);next();}
function login(model,key,role){return async(req,res)=>{const b=req.body||{};if(typeof b[key]!=='string'||typeof b.password!=='string'||Buffer.byteLength(b.password)>72)return error(res,'Invalid credentials',401);
  const u=await model.findOne({[key]:role==='teacher'?norm(b[key]):clean(b[key])}).select('+password');
  if(!u||!await bcrypt.compare(b.password,u.password))return error(res,'Invalid credentials',401);
  res.json({token:token(u,role)});
};}
r.post('/student/login',throttle,login(Student,'admissionNo','student'));
r.post('/teacher/login',throttle,login(Teacher,'facultyId','teacher'));
r.get('/student/me',studentAuth,(req,res)=>res.json(req.student));
r.get('/teacher/me',teacherAuth,(req,res)=>res.json(req.teacher));
r.get('/students',admin,async(req,res)=>res.json(await Student.find().sort({admissionNo:1}).limit(10000)));
r.post('/students',admin,async(req,res)=>{try{const s=await Student.create(await studentData(req.body,true));res.status(201).json({id:s.id});}catch(e){fail(res,e);}});
r.put('/students/:id',admin,async(req,res)=>{try{const s=await Student.findByIdAndUpdate(req.params.id,await studentData(req.body,false),{runValidators:true,new:true});if(!s)return error(res,'Student not found',404);res.json({id:s.id});}catch(e){fail(res,e);}});
r.delete('/students/:id',admin,async(req,res)=>{await Student.findByIdAndDelete(req.params.id);res.json({message:'Deleted'});});
r.post('/students/bulk',admin,async(req,res)=>{const rows=req.body?.rows;if(!Array.isArray(rows)||rows.length>3000)return error(res,'Maximum 3000 rows');let added=0,errors=[];for(const [i,row] of rows.entries()){try{await Student.create(await studentData(row,true));added++;}catch{errors.push({row:i+2,message:'Invalid or duplicate record'});}}res.json({added,errors});});
function classData(c){const out={branch:norm(c.branch),semester:Number(c.semester),section:norm(c.section),subject:clean(c.subject)};if(!out.branch||!out.section||out.section==='ALL'||!out.subject||!Number.isInteger(out.semester)||out.semester<1||out.semester>8)throw Error('Invalid class');return out;}
async function teacherData(body,create){const d={};for(const k of ['facultyId','name','email','department','designation','cabin'])if(body[k]!==undefined)d[k]=clean(body[k]);if(d.facultyId)d.facultyId=norm(d.facultyId);if(create||body.password)d.password=await passwordHash(body.password);
  if(body.classes!==undefined){if(!Array.isArray(body.classes)||body.classes.length>40)throw Error();d.classes=body.classes.map(classData);const keys=d.classes.map(c=>[c.branch,c.semester,c.section,c.subject.toUpperCase()].join('|'));if(new Set(keys).size!==keys.length)throw Error('Duplicate class');}
  return d;}
r.get('/teachers',admin,async(req,res)=>res.json(await Teacher.find().select('-photo').sort({facultyId:1})));
r.post('/teachers',admin,async(req,res)=>{try{const t=await Teacher.create(await teacherData(req.body,true));res.status(201).json({id:t.id});}catch(e){fail(res,e);}});
r.put('/teachers/:id',admin,async(req,res)=>{try{const t=await Teacher.findByIdAndUpdate(req.params.id,await teacherData(req.body,false),{new:true,runValidators:true});if(!t)return error(res,'Teacher not found',404);res.json({id:t.id});}catch(e){fail(res,e);}});
r.delete('/teachers/:id',admin,async(req,res)=>{await Teacher.findByIdAndDelete(req.params.id);res.json({message:'Deleted'});});
r.put('/teacher/profile',teacherAuth,async(req,res)=>{const d={};for(const k of ['email','cabin'])if(typeof req.body[k]==='string')d[k]=clean(req.body[k]).slice(0,200);
  if(req.body.photo!==undefined){const p=req.body.photo;if(typeof p!=='string'||p.length>420000||!(p===''||/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(p)))return error(res,'Use a JPG or PNG up to 300 KB');d.photo=p;}
  await Teacher.findByIdAndUpdate(req.teacher.id,d);res.json({message:'Profile saved'});});
function classMatches(student,c){return norm(student.branch)===c.branch&&Number(student.semester)===c.semester&&norm(student.section)===c.section;}
function teacherClass(t,raw){let c;try{c=classData(raw);}catch{return null;}return t.classes.find(a=>a.branch===c.branch&&a.semester===c.semester&&a.section===c.section&&a.subject===c.subject)||null;}
function exactText(v){return new RegExp('^'+String(v).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$','i');}
function classQuery(c){return {branch:exactText(c.branch),semester:c.semester,section:exactText(c.section)};}
r.get('/teacher/class-students',teacherAuth,async(req,res)=>{const c=teacherClass(req.teacher,req.query);if(!c)return error(res,'Class not assigned to you',403);res.json(await Student.find(classQuery(c)).select('name admissionNo branch semester section').sort({admissionNo:1}));});
r.get('/teacher/subject-records',teacherAuth,async(req,res)=>{const c=teacherClass(req.teacher,req.query);if(!c)return error(res,'Class not assigned to you',403);res.json(await SubjectRecord.find({teacher:req.teacher.id,subject:c.subject,branch:c.branch,semester:c.semester,section:c.section}));});
r.put('/teacher/subject-records/:id',teacherAuth,async(req,res)=>{try{const c=teacherClass(req.teacher,req.body);if(!c)return error(res,'Class not assigned to you',403);const s=await Student.findById(req.params.id);if(!s||!classMatches(s,c))return error(res,'Student not in this class',403);const d={};for(const k of ['attendance','marks','maxMarks'])if(req.body[k]!==''&&req.body[k]!==undefined){const n=Number(req.body[k]);if(!Number.isFinite(n))return error(res,'Invalid number');d[k]=n;}if(d.attendance!==undefined&&(d.attendance<0||d.attendance>100))return error(res,'Attendance must be 0–100');if((d.marks!==undefined||d.maxMarks!==undefined)&&(!(d.maxMarks>0)||!(d.marks>=0)||d.marks>d.maxMarks))return error(res,'Enter marks and maximum marks correctly');await SubjectRecord.findOneAndUpdate({student:s.id,teacher:req.teacher.id,subject:c.subject,semester:c.semester},{$set:{...d,branch:c.branch,section:c.section}},{upsert:true,runValidators:true,new:true});res.json({message:'Saved'});}catch(e){fail(res,e);}});
r.get('/student/subject-records',studentAuth,async(req,res)=>res.json(await SubjectRecord.find({student:req.student.id,semester:req.student.semester,branch:norm(req.student.branch),section:norm(req.student.section)}).select('subject attendance marks maxMarks')));
r.get('/content/:kind',async(req,res)=>{if(!kinds.includes(req.params.kind))return error(res,'Category not available',404);res.json(await Content.find({kind:req.params.kind}).sort({createdAt:-1}));});
r.post('/content',admin,async(req,res)=>{try{const {kind,title,details,date}=req.body;if(!kinds.includes(kind))return error(res,'Invalid category');if(kind==='calendar'&&(!/^\d{4}-\d{2}-\d{2}$/.test(date||'')||!Number.isFinite(Date.parse(date))))return error(res,'Select a valid date');res.status(201).json(await Content.create({kind,title,details,date:kind==='calendar'?date:undefined}));}catch(e){fail(res,e);}});
r.delete('/content/:id',admin,async(req,res)=>{await Content.findOneAndDelete({_id:req.params.id,kind:{$in:kinds}});res.json({message:'Deleted'});});
r.get('/faculty-directory',async(req,res)=>res.json(await Teacher.find().select('name department designation cabin photo').sort({name:1})));
r.get('/stats',async(req,res)=>{const [students,teachers,faculty]=await Promise.all([Student.countDocuments(),Teacher.countDocuments(),Content.countDocuments({kind:'faculty'})]);res.json({students,faculty:teachers+faculty,semesters:8});});
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:10*1024*1024,files:1,fields:12}});
function pdfUpload(req,res,next){upload.single('pdf')(req,res,e=>e?error(res,e.code==='LIMIT_FILE_SIZE'?'PDF must be at most 10 MB':'Upload error: '+(e.code||'invalid request')):next());}
function validPDF(f){return f&&f.buffer?.subarray(0,5).toString()==='%PDF-';}
const audience=s=>({branch:exactText(norm(s.branch)),semester:s.semester,section:{$in:[exactText(norm(s.section)),'ALL']}});
async function savePDF(req,res,teacher=null){try{if(!validPDF(req.file))return error(res,'Choose a valid PDF');const b=req.body;const kind=clean(b.kind),title=clean(b.title),branch=norm(b.branch),semester=Number(b.semester),section=norm(b.section),subject=clean(b.subject);const deadline=b.deadline?new Date(b.deadline):undefined;
  if(!docKinds.includes(kind)||!title||!branch||!section||!Number.isInteger(semester)||semester<1||semester>8||deadline&&!Number.isFinite(deadline.getTime()))return error(res,'Check all document fields');
  if(teacher&&(!teacherClass(teacher,{branch,semester,section,subject})||kind!=='assignments'))return error(res,'Class not assigned to you',403);
  const doc=await AcademicPDF.create({kind,title,branch,semester,section,subject,deadline,teacher:teacher?teacher.id:null,filename:'academic-document.pdf',data:req.file.buffer});res.status(201).json({id:doc.id,message:'PDF published'});
}catch(e){fail(res,e);}}
r.post('/academic-pdfs',admin,pdfUpload,(req,res)=>savePDF(req,res));
r.post('/teacher/academic-pdfs',teacherAuth,pdfUpload,(req,res)=>savePDF(req,res,req.teacher));
r.get('/academic-pdfs',admin,async(req,res)=>res.json(await AcademicPDF.find().sort({createdAt:-1})));
r.get('/teacher/academic-pdfs',teacherAuth,async(req,res)=>{const docs=await AcademicPDF.find({teacher:req.teacher.id}).sort({createdAt:-1}).lean();const scoped=docs.filter(d=>teacherClass(req.teacher,d));const out=await Promise.all(scoped.map(async d=>{const roster=await Student.find(classQuery(d)).select('_id').lean();const submitted=await Submission.countDocuments({assignment:d._id,student:{$in:roster.map(s=>s._id)}});return {...d,totalStudents:roster.length,submittedCount:submitted};}));res.json(out);});
r.get('/student/academic-pdfs',studentAuth,async(req,res)=>{const docs=await AcademicPDF.find(audience(req.student)).sort({createdAt:-1}).lean();const subs=await Submission.find({student:req.student.id,assignment:{$in:docs.map(d=>d._id)}}).select('assignment submittedAt late').lean();const map=new Map(subs.map(s=>[String(s.assignment),s]));res.json(docs.map(d=>({...d,submission:map.get(String(d._id))||null})));});
function download(res,doc){if(!doc)return error(res,'Document not available',404);res.set({'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="academic-document.pdf"','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});res.send(doc.data);}
r.get('/academic-pdfs/:id/download',admin,async(req,res)=>download(res,await AcademicPDF.findById(req.params.id).select('+data')));
r.get('/teacher/academic-pdfs/:id/download',teacherAuth,async(req,res)=>{const d=await AcademicPDF.findOne({_id:req.params.id,teacher:req.teacher.id}).select('+data');download(res,d&&teacherClass(req.teacher,d)?d:null);});
r.get('/student/academic-pdfs/:id/download',studentAuth,async(req,res)=>download(res,await AcademicPDF.findOne({_id:req.params.id,...audience(req.student)}).select('+data')));
async function removePDF(req,res,teacher){const query={_id:req.params.id,...(teacher?{teacher:teacher.id}:{})};const d=await AcademicPDF.findOne(query);if(!d||teacher&&!teacherClass(teacher,d))return error(res,'Document not available',404);if(await Submission.exists({assignment:d.id}))return error(res,'Cannot delete an assignment with submissions.');await AcademicPDF.deleteOne({_id:d.id});res.json({message:'Deleted'});}
r.delete('/academic-pdfs/:id',admin,(req,res)=>removePDF(req,res));
r.delete('/teacher/academic-pdfs/:id',teacherAuth,(req,res)=>removePDF(req,res,req.teacher));
r.post('/student/assignments/:id/submission',studentAuth,pdfUpload,async(req,res)=>{try{if(!validPDF(req.file))return error(res,'Choose a valid solution PDF');const doc=await AcademicPDF.findOne({_id:req.params.id,kind:'assignments',...audience(req.student)});if(!doc)return error(res,'Assignment not available',404);const submittedAt=new Date(),late=!!doc.deadline&&submittedAt>doc.deadline;
  await Submission.findOneAndUpdate({assignment:doc.id,student:req.student.id},{$set:{filename:'solution.pdf',data:req.file.buffer,submittedAt,late}},{upsert:true,runValidators:true,new:true});res.json({message:'Assignment submitted successfully',submittedAt,late});
}catch(e){fail(res,e);}});
r.get('/student/assignments/:id/submission/download',studentAuth,async(req,res)=>{const d=await AcademicPDF.findOne({_id:req.params.id,kind:'assignments',...audience(req.student)});download(res,d?await Submission.findOne({assignment:d.id,student:req.student.id}).select('+data'):null);});
async function allowedAssignment(id,teacher){const d=await AcademicPDF.findOne({_id:id,kind:'assignments',...(teacher?{teacher:teacher.id}:{})});return d&&(!teacher||teacherClass(teacher,d))?d:null;}
async function report(req,res,teacher){const d=await allowedAssignment(req.params.id,teacher);if(!d)return error(res,'Assignment not available',404);const q={branch:exactText(d.branch),semester:d.semester,...(d.section==='ALL'?{}:{section:exactText(d.section)})};const students=await Student.find(q).select('name admissionNo').sort({admissionNo:1}).lean();const subs=await Submission.find({assignment:d.id,student:{$in:students.map(s=>s._id)}}).select('student submittedAt late').lean();const m=new Map(subs.map(s=>[String(s.student),s]));res.json({title:d.title,total:students.length,submitted:subs.length,rows:students.map(s=>({...s,submission:m.get(String(s._id))||null}))});}
r.get('/assignments/:id/submissions',admin,(req,res)=>report(req,res));
r.get('/teacher/assignments/:id/submissions',teacherAuth,(req,res)=>report(req,res,req.teacher));
async function getSubmission(req,res,teacher){const d=await allowedAssignment(req.params.id,teacher);if(!d)return error(res,'Assignment not available',404);download(res,await Submission.findOne({_id:req.params.subId,assignment:d.id}).select('+data'));}
r.get('/assignments/:id/submissions/:subId/download',admin,(req,res)=>getSubmission(req,res));
r.get('/teacher/assignments/:id/submissions/:subId/download',teacherAuth,(req,res)=>getSubmission(req,res,req.teacher));
module.exports=r;
module.exports.initModels=()=>Promise.all([Student.init(),Teacher.init(),Submission.init(),SubjectRecord.init()]);
