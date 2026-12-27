"use strict";
/* Pizzaria Manjares — servidor para Render (plano gratuito).
   Banco: Postgres se DATABASE_URL existir; senão SQLite em arquivo (DB_PATH).
   Cardápio, ADM e senha vivem no servidor. */
const http=require("http"),fs=require("fs"),path=require("path"),crypto=require("crypto");
const PORT=process.env.PORT||3000;
const INDEX_PATH=[path.join(__dirname,"public","index.html"),path.join(__dirname,"index.html")].find(p=>fs.existsSync(p));
if(!INDEX_PATH)throw new Error("index.html nao encontrado (nem em public/, nem na raiz)");
const INDEX=fs.readFileSync(INDEX_PATH);
const sha=s=>crypto.createHash("sha256").update(String(s)).digest("hex");
const now=()=>Date.now();
const DEFAULT_SETTINGS={name:"Pizzaria Manjares",notice:"",hours:"Todos os dias, das 18h às 23h",isOpen:true,feeFloriano:500,feeBarao:800,bordaPrice:800,whatsapp:"",logo:null,footerText:"Pizzaria Manjares\nEntrega em Floriano-PI e Barão de Grajaú-MA · Todos os dias, das 18h às 23h\nMonte seu pedido aqui e finalize pelo WhatsApp.",novidadesText:""};
const SEED_ITEMS=[
["Mussarela","Molho de tomate, mussarela e orégano","Tradicionais","pizza",3000,4000,5000,null,1,1],
["Calabresa","Molho de tomate, mussarela, calabresa fatiada, cebola e orégano","Tradicionais","pizza",3200,4200,5200,null,1,1],
["Portuguesa","Molho de tomate, mussarela, presunto, ovo cozido, cebola, pimentão e azeitona","Tradicionais","pizza",3400,4500,5500,null,1,1],
["Frango com Catupiry","Molho de tomate, mussarela, frango desfiado e catupiry","Tradicionais","pizza",3500,4600,5600,null,1,1],
["Marguerita","Molho de tomate, mussarela, tomate em rodelas e manjericão fresco","Tradicionais","pizza",3200,4200,5200,null,1,1],
["Napolitana","Molho de tomate, mussarela, tomate, parmesão e orégano","Tradicionais","pizza",3200,4200,5200,null,1,1],
["Quatro Queijos","Molho de tomate, mussarela, catupiry, parmesão e gorgonzola","Especiais","pizza",3800,5000,6000,null,1,1],
["Bacon","Molho de tomate, mussarela, bacon crocante e orégano","Especiais","pizza",3800,5000,6000,null,1,1],
["Carne de Sol com Catupiry","Molho de tomate, mussarela, carne de sol desfiada, catupiry e cebola roxa","Especiais","pizza",4000,5200,6200,null,1,1],
["Baiana","Molho de tomate, mussarela, calabresa, pimenta, cebola e orégano","Especiais","pizza",3600,4700,5700,null,1,1],
["Chocolate com Morango","Chocolate ao leite e morangos frescos","Doces","pizza",3400,4400,5400,null,1,1],
["Banana com Canela","Banana fatiada, açúcar, canela e leite condensado","Doces","pizza",3000,4000,5000,null,1,1],
["Coca-Cola 2L","Garrafa de 2 litros, gelada","Bebidas","single",null,null,null,1400,0,0],
["Guaraná 2L","Garrafa de 2 litros, gelada","Bebidas","single",null,null,null,1200,0,0],
["Água Mineral 500ml","Garrafa de 500ml, gelada","Bebidas","single",null,null,null,400,0,0]];
let db;
async function initDb(){
 const schema=[
 `CREATE TABLE IF NOT EXISTS settings(id INTEGER PRIMARY KEY,data TEXT)`,
 `CREATE TABLE IF NOT EXISTS items(id SERIAL PRIMARY KEY,name TEXT,description TEXT,category TEXT,kind TEXT,price_p INTEGER,price_m INTEGER,price_g INTEGER,price_single INTEGER,promo_p INTEGER,promo_m INTEGER,promo_g INTEGER,promo_single INTEGER,allow_borda INTEGER DEFAULT 1,allow_extras INTEGER DEFAULT 1,available INTEGER DEFAULT 1,photo TEXT,sort_order INTEGER DEFAULT 0)`,
 `CREATE TABLE IF NOT EXISTS extras(id SERIAL PRIMARY KEY,name TEXT,price INTEGER,available INTEGER DEFAULT 1,sort_order INTEGER DEFAULT 0)`,
 `CREATE TABLE IF NOT EXISTS combos(id SERIAL PRIMARY KEY,name TEXT,description TEXT,price INTEGER,available INTEGER DEFAULT 1,photo TEXT,sort_order INTEGER DEFAULT 0)`,
 `CREATE TABLE IF NOT EXISTS novidades(id SERIAL PRIMARY KEY,title TEXT,text TEXT,available INTEGER DEFAULT 1,sort_order INTEGER DEFAULT 0)`,
 `CREATE TABLE IF NOT EXISTS auth(id INTEGER PRIMARY KEY,pass_hash TEXT)`,
 `CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,expires BIGINT)`];
 if(process.env.DATABASE_URL){
  const{Pool}=require("pg");
  const pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:/render\.com|amazonaws/.test(process.env.DATABASE_URL)?{rejectUnauthorized:false}:undefined});
  db={async run(sql,p=[]){let i=0;const q=sql.replace(/\?/g,()=>"$"+(++i));const r=await pool.query(q,p);return{changes:r.rowCount,lastId:r.rows[0]&&r.rows[0].id};},
      async get(sql,p=[]){let i=0;const q=sql.replace(/\?/g,()=>"$"+(++i));return(await pool.query(q,p)).rows[0]||null;},
      async all(sql,p=[]){let i=0;const q=sql.replace(/\?/g,()=>"$"+(++i));return(await pool.query(q,p)).rows;},
      ret:" RETURNING id"};
 }else{
  const{DatabaseSync}=require("node:sqlite");
  const file=process.env.DB_PATH||path.join(__dirname,"data.sqlite");
  fs.mkdirSync(path.dirname(file),{recursive:true});
  const lite=new DatabaseSync(file);
  const conv=sql=>sql.replace(/SERIAL PRIMARY KEY/g,"INTEGER PRIMARY KEY AUTOINCREMENT");
  db={async run(sql,p=[]){const r=lite.prepare(conv(sql)).run(...p);return{changes:Number(r.changes),lastId:Number(r.lastInsertRowid)};},
      async get(sql,p=[]){return lite.prepare(conv(sql)).get(...p)||null;},
      async all(sql,p=[]){return lite.prepare(conv(sql)).all(...p);},
      ret:""};
 }
 for(const s of schema)await db.run(s);
 if(!(await db.get("SELECT id FROM settings WHERE id=1")))
  await db.run("INSERT INTO settings(id,data) VALUES(1,?)",[JSON.stringify(DEFAULT_SETTINGS)]);
 if(!(await db.get("SELECT id FROM items LIMIT 1"))){
  let i=0;
  for(const it of SEED_ITEMS)
   await db.run(`INSERT INTO items(name,description,category,kind,price_p,price_m,price_g,price_single,allow_borda,allow_extras,available,sort_order) VALUES(?,?,?,?,?,?,?,?,?,?,1,?)`,
    [it[0],it[1],it[2],it[3],it[4],it[5],it[6],it[7],it[8],it[9],i++]);
 }
}
function hashPass(pass){const salt=crypto.randomBytes(16).toString("hex");return salt+":"+crypto.scryptSync(pass,salt,64).toString("hex");}
function checkPass(pass,stored){const[salt,hash]=String(stored||"").split(":");if(!salt||!hash)return false;
 return crypto.timingSafeEqual(crypto.scryptSync(pass,salt,64),Buffer.from(hash,"hex"));}
async function newSession(res){const token=crypto.randomBytes(32).toString("hex");
 await db.run("INSERT INTO sessions(token_hash,expires) VALUES(?,?)",[sha(token),now()+30*24*3600*1000]);
 res.setHeader("Set-Cookie",`manjares_adm=${token}; HttpOnly; Path=/; Max-Age=${30*24*3600}; SameSite=Lax`+(process.env.NODE_ENV==="production"?"; Secure":""));}
async function isAdmin(req){const m=/(?:^|;\s*)manjares_adm=([a-f0-9]{64})/.exec(req.headers.cookie||"");
 if(!m)return false;return !!(await db.get("SELECT token_hash FROM sessions WHERE token_hash=? AND expires>?",[sha(m[1]),now()]));}
const hits=new Map();
function rateLimited(req,key){const id=(req.headers["x-forwarded-for"]||req.socket.remoteAddress||"?")+":"+key;
 const arr=(hits.get(id)||[]).filter(t=>now()-t<10*60*1000);arr.push(now());hits.set(id,arr);return arr.length>30;}
function send(res,code,obj){res.writeHead(code,{"Content-Type":"application/json; charset=utf-8","X-Content-Type-Options":"nosniff","Cache-Control":"no-store"});res.end(JSON.stringify(obj));}
function readBody(req){return new Promise((resolve,reject)=>{let d="";
 req.on("data",c=>{d+=c;if(d.length>2500000){req.destroy();reject(new Error("big"));}});
 req.on("end",()=>{try{resolve(d?JSON.parse(d):{});}catch(e){reject(e);}});req.on("error",reject);});}
const intOrNull=v=>v===null||v===undefined||v===""?null:Math.max(0,parseInt(v,10)||0);
const boolInt=v=>v?1:0;
const str=(v,n)=>String(v||"").trim().slice(0,n||200);
const photoOk=v=>!v||(/^data:image\/(jpeg|png|webp);base64,/.test(v)&&v.length<1800000);
async function menuData(){
 const s=await db.get("SELECT data FROM settings WHERE id=1");
 const settings=Object.assign({},DEFAULT_SETTINGS,JSON.parse(s.data));
 const items=(await db.all("SELECT * FROM items ORDER BY sort_order,id")).map(r=>({
  id:r.id,name:r.name,description:r.description,category:r.category,kind:r.kind,
  priceP:r.price_p,priceM:r.price_m,priceG:r.price_g,priceSingle:r.price_single,
  promoP:r.promo_p,promoM:r.promo_m,promoG:r.promo_g,promoSingle:r.promo_single,
  allowBorda:!!r.allow_borda,allowExtras:!!r.allow_extras,available:!!r.available,photo:r.photo,sortOrder:r.sort_order}));
 const extras=(await db.all("SELECT * FROM extras ORDER BY sort_order,id")).map(r=>({id:r.id,name:r.name,price:r.price,available:!!r.available}));
 const combos=(await db.all("SELECT * FROM combos ORDER BY sort_order,id")).map(r=>({id:r.id,name:r.name,description:r.description,price:r.price,available:!!r.available,photo:r.photo}));
 const novidades=(await db.all("SELECT * FROM novidades ORDER BY sort_order,id")).map(r=>({id:r.id,title:r.title,text:r.text,available:!!r.available}));
 return{settings,items,extras,combos,novidades};
}
async function move(table,id,dir){
 const rows=await db.all(`SELECT id FROM ${table} ORDER BY sort_order,id`);
 const idx=rows.findIndex(r=>r.id===id);const j=idx+dir;
 if(idx<0||j<0||j>=rows.length)return;
 const a=rows[idx].id,b=rows[j].id;rows[idx].id=b;rows[j].id=a;
 for(let i=0;i<rows.length;i++)await db.run(`UPDATE ${table} SET sort_order=? WHERE id=?`,[i,rows[i].id]);
}
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,"http://x");
  if(url.pathname==="/"||url.pathname==="/index.html"){
   res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","X-Content-Type-Options":"nosniff"});return res.end(INDEX);}
  if(url.pathname==="/healthz")return send(res,200,{ok:true});
  if(!url.pathname.startsWith("/api/"))return send(res,404,{error:"Não encontrado."});
  const body=req.method==="POST"?await readBody(req):{};
  if(url.pathname==="/api/menu")return send(res,200,await menuData());
  if(url.pathname==="/api/admin-status"){
   const a=await db.get("SELECT id FROM auth WHERE id=1");
   return send(res,200,{hasPassword:!!a,needsSetupCode:!!process.env.ADMIN_SETUP_CODE,loggedIn:await isAdmin(req)});}
  if(url.pathname==="/api/setup"&&req.method==="POST"){
   if(rateLimited(req,"setup"))return send(res,429,{error:"Muitas tentativas. Aguarde alguns minutos."});
   if(await db.get("SELECT id FROM auth WHERE id=1"))return send(res,409,{error:"A senha já foi criada. Entre com ela."});
   if(process.env.ADMIN_SETUP_CODE&&String(body.setupCode||"")!==process.env.ADMIN_SETUP_CODE)
    return send(res,401,{error:"Código de instalação incorreto. Veja ADMIN_SETUP_CODE nas variáveis do Render."});
   const pass=String(body.password||"");
   if(pass.length<6)return send(res,400,{error:"A senha precisa de pelo menos 6 caracteres."});
   await db.run("INSERT INTO auth(id,pass_hash) VALUES(1,?)",[hashPass(pass)]);
   await newSession(res);return send(res,200,{ok:true});}
  if(url.pathname==="/api/login"&&req.method==="POST"){
   if(rateLimited(req,"login"))return send(res,429,{error:"Muitas tentativas. Aguarde alguns minutos."});
   const a=await db.get("SELECT pass_hash FROM auth WHERE id=1");
   if(!a||!checkPass(String(body.password||""),a.pass_hash))return send(res,401,{error:"Senha incorreta."});
   await newSession(res);return send(res,200,{ok:true});}
  if(url.pathname==="/api/logout"&&req.method==="POST"){
   const m=/(?:^|;\s*)manjares_adm=([a-f0-9]{64})/.exec(req.headers.cookie||"");
   if(m)await db.run("DELETE FROM sessions WHERE token_hash=?",[sha(m[1])]);
   res.setHeader("Set-Cookie","manjares_adm=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax");
   return send(res,200,{ok:true});}
  if(!(await isAdmin(req)))return send(res,401,{error:"Entre no painel ADM para continuar."});
  const p=url.pathname;
  if(p==="/api/settings"&&req.method==="POST"){
   const cur=(await menuData()).settings;
   const next=Object.assign({},cur,{
    name:str(body.name,80)||cur.name,notice:str(body.notice,300),hours:str(body.hours,120),
    isOpen:!!body.isOpen,feeFloriano:intOrNull(body.feeFloriano)??0,feeBarao:intOrNull(body.feeBarao)??0,
    bordaPrice:intOrNull(body.bordaPrice)??0,whatsapp:String(body.whatsapp||"").replace(/\D/g,"").slice(0,15),
    footerText:str(body.footerText,600),novidadesText:str(body.novidadesText,600)});
   if(body.logo!==undefined){if(!photoOk(body.logo))return send(res,400,{error:"Imagem inválida ou grande demais."});next.logo=body.logo||null;}
   await db.run("UPDATE settings SET data=? WHERE id=1",[JSON.stringify(next)]);
   return send(res,200,{ok:true});}
  if(p==="/api/item"&&req.method==="POST"){
   if(!str(body.name,80))return send(res,400,{error:"Dê um nome ao item."});
   if(body.photo!==undefined&&!photoOk(body.photo))return send(res,400,{error:"Foto inválida ou grande demais."});
   const vals=[str(body.name,80),str(body.description,300),str(body.category,60)||"Cardápio",
    body.kind==="single"?"single":"pizza",intOrNull(body.priceP),intOrNull(body.priceM),intOrNull(body.priceG),
    intOrNull(body.priceSingle),boolInt(body.allowBorda),boolInt(body.allowExtras),boolInt(body.available)];
   if(body.id){
    await db.run("UPDATE items SET name=?,description=?,category=?,kind=?,price_p=?,price_m=?,price_g=?,price_single=?,allow_borda=?,allow_extras=?,available=? WHERE id=?",[...vals,body.id]);
    if(body.photo!==undefined)await db.run("UPDATE items SET photo=? WHERE id=?",[body.photo||null,body.id]);
   }else{
    const max=await db.get("SELECT MAX(sort_order) AS m FROM items");
    const r=await db.run(`INSERT INTO items(name,description,category,kind,price_p,price_m,price_g,price_single,allow_borda,allow_extras,available,photo,sort_order) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)${db.ret}`,
     [...vals,body.photo||null,(max&&max.m!=null?max.m+1:0)]);
    return send(res,200,{ok:true,id:r.lastId});}
   return send(res,200,{ok:true});}
  if(p==="/api/item/delete"&&req.method==="POST"){await db.run("DELETE FROM items WHERE id=?",[body.id]);return send(res,200,{ok:true});}
  if(p==="/api/item/move"&&req.method==="POST"){await move("items",body.id,body.dir<0?-1:1);return send(res,200,{ok:true});}
  if(p==="/api/promo"&&req.method==="POST"){
   await db.run("UPDATE items SET promo_p=?,promo_m=?,promo_g=?,promo_single=? WHERE id=?",
    [intOrNull(body.promoP),intOrNull(body.promoM),intOrNull(body.promoG),intOrNull(body.promoSingle),body.id]);
   return send(res,200,{ok:true});}
  const crud={
   extra:{table:"extras",cols:["name","price","available"],vals:b=>[str(b.name,80),intOrNull(b.price)??0,boolInt(b.available)]},
   combo:{table:"combos",cols:["name","description","price","available"],vals:b=>[str(b.name,80),str(b.description,300),intOrNull(b.price)??0,boolInt(b.available)],photo:true},
   novidade:{table:"novidades",cols:["title","text","available"],vals:b=>[str(b.title,100),str(b.text,600),boolInt(b.available)]}};
  for(const[key,cfg]of Object.entries(crud)){
   if(p===`/api/${key}`&&req.method==="POST"){
    const vals=cfg.vals(body);
    if(!vals[0])return send(res,400,{error:"Preencha o nome/título."});
    if(cfg.photo&&body.photo!==undefined&&!photoOk(body.photo))return send(res,400,{error:"Foto inválida ou grande demais."});
    if(body.id){
     await db.run(`UPDATE ${cfg.table} SET ${cfg.cols.map(c=>c+"=?").join(",")} WHERE id=?`,[...vals,body.id]);
     if(cfg.photo&&body.photo!==undefined)await db.run(`UPDATE ${cfg.table} SET photo=? WHERE id=?`,[body.photo||null,body.id]);
    }else{
     const max=await db.get(`SELECT MAX(sort_order) AS m FROM ${cfg.table}`);
     const cols=cfg.photo?[...cfg.cols,"photo","sort_order"]:[...cfg.cols,"sort_order"];
     const all=cfg.photo?[...vals,body.photo||null,(max&&max.m!=null?max.m+1:0)]:[...vals,(max&&max.m!=null?max.m+1:0)];
     const r=await db.run(`INSERT INTO ${cfg.table}(${cols.join(",")}) VALUES(${cols.map(()=>"?").join(",")})${db.ret}`,all);
     return send(res,200,{ok:true,id:r.lastId});}
    return send(res,200,{ok:true});}
   if(p===`/api/${key}/delete`&&req.method==="POST"){await db.run(`DELETE FROM ${cfg.table} WHERE id=?`,[body.id]);return send(res,200,{ok:true});}
   if(p===`/api/${key}/move`&&req.method==="POST"){await move(cfg.table,body.id,body.dir<0?-1:1);return send(res,200,{ok:true});}
  }
  if(p==="/api/change-password"&&req.method==="POST"){
   const a=await db.get("SELECT pass_hash FROM auth WHERE id=1");
   if(!checkPass(String(body.current||""),a.pass_hash))return send(res,401,{error:"Senha atual incorreta."});
   const pass=String(body.password||"");
   if(pass.length<6)return send(res,400,{error:"A senha nova precisa de pelo menos 6 caracteres."});
   await db.run("UPDATE auth SET pass_hash=? WHERE id=1",[hashPass(pass)]);
   await db.run("DELETE FROM sessions");await newSession(res);
   return send(res,200,{ok:true});}
  return send(res,404,{error:"Não encontrado."});
 }catch(err){console.error(err);return send(res,500,{error:"Erro no servidor. Tente de novo."});}
});
initDb().then(()=>server.listen(PORT,()=>console.log("Pizzaria Manjares ouvindo na porta "+PORT+(process.env.DATABASE_URL?" (Postgres)":" (SQLite)"))))
 .catch(e=>{console.error("Falha ao iniciar o banco:",e);process.exit(1);});
