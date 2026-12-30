const express=require('express'),path=require('path');
require('dotenv').config({path:path.join(__dirname,'.env')});
const connectDB=require('./config/db');
const campusRoutes=require('./routes/campusRoutes');
const app=express();
app.disable('x-powered-by');
app.use((req,res,next)=>{res.set('X-Content-Type-Options','nosniff');res.set('Referrer-Policy','same-origin');if(req.path.startsWith('/api/'))res.set('Cache-Control','no-store');next();});
app.use(express.json({limit:'4mb'}));
app.use('/api/admin',require('./routes/adminRoutes'));
app.use('/api',campusRoutes);
app.use('/api',(req,res)=>res.status(404).json({message:'API not found'}));
app.use(express.static(path.join(__dirname,'../Frontend')));
app.get('/',(req,res)=>res.sendFile(path.join(__dirname,'../Frontend/index.html')));
app.use((err,req,res,next)=>{console.error(err.name);res.status(err.status===413?413:err.name==='CastError'?400:500).json({message:err.status===413?'Request too large':err.name==='CastError'?'Invalid ID':'Request failed'});});
async function start(){if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32)throw Error('Run node setup.js first');await connectDB();await campusRoutes.initModels();app.listen(process.env.PORT||5000,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+(process.env.PORT||5000)));}
if(require.main===module)start().catch(e=>{console.error(e.message);process.exit(1);});
module.exports=app;
