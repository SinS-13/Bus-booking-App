const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;
const SECRET = process.env.RB_SECRET || 'dev-secret-change-me';
const DB_FILE = path.join(__dirname, 'data', 'db.json');

app.use(cors());
app.use(bodyParser.json());

function readDB(){
  try{ return JSON.parse(fs.readFileSync(DB_FILE,'utf8')); }catch(e){ return {users:[], reservations:[], pricing:{sleeper:400,seater:250,ac:500}} }
}
function writeDB(db){ fs.writeFileSync(DB_FILE, JSON.stringify(db,null,2),'utf8'); }

// Register
app.post('/api/register', (req,res)=>{
  const {name,email,password} = req.body;
  if(!email || !password) return res.status(400).json({error:'email,password required'});
  const db = readDB();
  if(db.users.find(u=>u.email===email)) return res.status(409).json({error:'exists'});
  const hash = bcrypt.hashSync(password,10);
  const user = {id:Date.now(),name,email,password:hash};
  db.users.push(user); writeDB(db);
  res.json({ok:true});
});

// Login
app.post('/api/login', (req,res)=>{
  const {email,password} = req.body;
  const db = readDB();
  const user = db.users.find(u=>u.email===email);
  if(!user) return res.status(401).json({error:'invalid'});
  if(!bcrypt.compareSync(password,user.password)) return res.status(401).json({error:'invalid'});
  const token = jwt.sign({id:user.id,email:user.email,name:user.name}, SECRET, {expiresIn:'6h'});
  res.json({token,user:{id:user.id,email:user.email,name:user.name}});
});

// middleware
function auth(req,res,next){
  const header = req.headers.authorization||'';
  const parts = header.split(' ');
  if(parts.length!==2) return res.status(401).json({error:'unauth'});
  const tok = parts[1];
  try{ const p = jwt.verify(tok, SECRET); req.user = p; next(); }catch(e){ return res.status(401).json({error:'unauth'}); }
}

// pricing
app.get('/api/pricing', (req,res)=>{
  const db = readDB(); res.json(db.pricing||{});
});

// reservations: query by tripKey
app.get('/api/reservations', (req,res)=>{
  const {tripKey} = req.query;
  const db = readDB();
  const list = db.reservations.filter(r=>r.tripKey===tripKey);
  res.json(list);
});

app.post('/api/reservations', auth, (req,res)=>{
  const {tripKey,seats,from,to,date,busType} = req.body;
  if(!tripKey || !Array.isArray(seats) || seats.length===0) return res.status(400).json({error:'bad'});
  const db = readDB();
  // check conflicts
  const existing = db.reservations.filter(r=>r.tripKey===tripKey).map(r=>r.seat);
  for(const s of seats){ if(existing.includes(s)) return res.status(409).json({error:'conflict',seat:s}); }
  // append
  seats.forEach(s=> db.reservations.push({id:Date.now()+Math.random(),seat:s,tripKey,from,to,date,busType,userEmail:req.user.email,userName:req.user.name,created:Date.now()}));
  writeDB(db);
  res.json({ok:true});
});

// simple static serve for SPA file
app.use('/', express.static(path.join(__dirname)));

app.listen(PORT, ()=> console.log('Server running on',PORT));
