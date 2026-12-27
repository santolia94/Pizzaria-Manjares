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
const DEFAULT_FOOTER="Pizzaria Manjares Delivery\nEntrega em Floriano-PI (R$ 7,00) e Barão de Grajaú-MA (R$ 9,00) · Todos os dias, das 18h às 23h\nWhatsApp: (89) 99413-3774 · (89) 99468-0095\nPagamento: Pix, débito, crédito (com acréscimo) ou espécie.\nMonte seu pedido aqui e finalize pelo WhatsApp.";
const DEFAULT_SETTINGS={name:"Pizzaria Manjares",notice:"",hours:"Todos os dias, das 18h às 23h",isOpen:true,feeFloriano:700,feeBarao:900,bordaPrice:800,whatsapp:"5589994133774",phone2:"5589994680095",paymentText:"Pix, débito, crédito (com acréscimo) ou espécie",logo:null,footerText:DEFAULT_FOOTER,novidadesText:"",menuVersion:2};
const SEED_ITEMS=[
["3 Queijos","3 queijos e orégano.","Sabores","pizza",3000,4000,5000,7000,null,1,1,0],
["Marguerita","Queijo, tomate e manjericão.","Sabores","pizza",3000,4000,5000,7000,null,1,1,0],
["Frango com Catupiry","Queijo, frango desfiado e catupiry.","Sabores","pizza",3000,4000,5000,7000,null,1,1,0],
["Alho e Óleo","Queijo, azeite de oliva e alho.","Sabores","pizza",3000,4000,5000,7000,null,1,1,0],
["Frango com Palhas","Queijo, frango e batata palito.","Sabores","pizza",3000,4000,5000,7000,null,1,1,0],
["Presunto e Queijo","Queijo, presunto e orégano.","Sabores","pizza",3000,4000,5000,7000,null,1,1,0],
["Portuguesa","Queijo, presunto, ovo, cebola e pimentão.","Sabores","pizza",3000,4000,5000,7000,null,1,1,0],
["Napolitana","Queijo, tomate e catupiry.","Sabores","pizza",3000,4000,5000,7000,null,1,1,0],
["Bauru","Queijo, presunto e tomate.","Sabores","pizza",3000,4000,5000,7000,null,1,1,0],
["Caipira","Queijo, frango desfiado, ovo e milho.","Sabores","pizza",3000,4000,5000,7000,null,1,1,0],
["Vegetariana","Queijo, tomate, cebola, pimentão e milho.","Sabores","pizza",3000,4000,5000,7000,null,1,1,0],
["Baiana","Queijo, calabresa, cebola e pimenta calabresa.","Sabores","pizza",3000,4000,5000,7000,null,1,1,0],
["Frango","Queijo e frango desfiado.","Sabores","pizza",3000,4000,5000,7000,null,1,1,0],
["Queijo","Queijo e orégano.","Sabores","pizza",3000,4000,5000,7000,null,1,1,0],
["Calabresa","Queijo e calabresa.","Sabores","pizza",3000,4000,5000,7000,null,1,1,0],
["Mexicana","Queijo, presunto, calabresa, ovo, milho, pimentão e molho picante.","Sabores","pizza",3000,4000,5000,7000,null,1,1,0],
["Strogonoff de Frango","Queijo, frango, molho de strogonoff e batata palha.","Especiais","pizza",3000,4000,5000,7000,null,1,1,1],
["Nordestina","Queijo, carne de sol e cebola.","Especiais","pizza",3000,4000,5000,7000,null,1,1,1]];
/* Itens fictícios das versões anteriores: só são removidos na migração se
   estiverem exatamente como vieram (sem foto/promoção e sem edição do Arthur).
   Qualquer item criado ou editado por ele é preservado. */
const OLD_SEED={
"mussarela":["Molho de tomate, mussarela e orégano",3000,4000,5000],
"calabresa":["Molho de tomate, mussarela, calabresa fatiada, cebola e orégano",3200,4200,5200],
"portuguesa":["Molho de tomate, mussarela, presunto, ovo cozido, cebola, pimentão e azeitona",3400,4500,5500],
"frango com catupiry":["Molho de tomate, mussarela, frango desfiado e catupiry",3500,4600,5600],
"marguerita":["Molho de tomate, mussarela, tomate em rodelas e manjericão fresco",3200,4200,5200],
"napolitana":["Molho de tomate, mussarela, tomate, parmesão e orégano",3200,4200,5200],
"quatro queijos":["Molho de tomate, mussarela, catupiry, parmesão e gorgonzola",3800,5000,6000],
"bacon":["Molho de tomate, mussarela, bacon crocante e orégano",3800,5000,6000],
"carne de sol com catupiry":["Molho de tomate, mussarela, carne de sol desfiada, catupiry e cebola roxa",4000,5200,6200],
"baiana":["Molho de tomate, mussarela, calabresa, pimenta, cebola e orégano",3600,4700,5700],
"chocolate com morango":["Chocolate ao leite e morangos frescos",3400,4400,5400],
"banana com canela":["Banana fatiada, açúcar, canela e leite condensado",3000,4000,5000],
"estrogonofe de frango":["Molho de tomate, mussarela e estrogonofe de frango",4000,5200,6200],
"nordestina":["Molho de tomate, mussarela, carne de sol, queijo coalho e cebola roxa",4000,5200,6200]};
const OLD_SINGLE={"coca-cola 2l":["Garrafa de 2 litros, gelada",1400],"guaraná 2l":["Garrafa de 2 litros, gelada",1200],"água mineral 500ml":["Garrafa de 500ml, gelada",400]};
const OLD_FOOTER="Pizzaria Manjares\nEntrega em Floriano-PI e Barão de Grajaú-MA · Todos os dias, das 18h às 23h\nMonte seu pedido aqui e finalize pelo WhatsApp.";
const normName=s=>String(s||"").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
let db;
async function initDb(){
 const schema=[
 `CREATE TABLE IF NOT EXISTS settings(id INTEGER PRIMARY KEY,data TEXT)`,
 `CREATE TABLE IF NOT EXISTS items(id SERIAL PRIMARY KEY,name TEXT,description TEXT,category TEXT,kind TEXT,price_p INTEGER,price_m INTEGER,price_g INTEGER,price_gg INTEGER,price_single INTEGER,promo_p INTEGER,promo_m INTEGER,promo_g INTEGER,promo_gg INTEGER,promo_single INTEGER,is_special INTEGER DEFAULT 0,special_price INTEGER DEFAULT 900,allow_borda INTEGER DEFAULT 1,allow_extras INTEGER DEFAULT 1,available INTEGER DEFAULT 1,photo TEXT,sort_order INTEGER DEFAULT 0)`,
 `CREATE TABLE IF NOT EXISTS extras(id SERIAL PRIMARY KEY,name TEXT,price INTEGER,available INTEGER DEFAULT 1,sort_order INTEGER DEFAULT 0)`,
 `CREATE TABLE IF NOT EXISTS combos(id SERIAL PRIMARY KEY,name TEXT,description TEXT,price INTEGER,available INTEGER DEFAULT 1,photo TEXT,sort_order INTEGER DEFAULT 0)`,
 `CREATE TABLE IF NOT EXISTS promotions(id SERIAL PRIMARY KEY,title TEXT,description TEXT,includes TEXT,price INTEGER,old_price INTEGER,available INTEGER DEFAULT 1,photo TEXT,starts_on TEXT,ends_on TEXT,weekdays TEXT,sort_order INTEGER DEFAULT 0)`,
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
 for(const col of ["price_gg INTEGER","promo_gg INTEGER","is_special INTEGER DEFAULT 0","special_price INTEGER DEFAULT 900"]){
  try{await db.run(`ALTER TABLE items ADD COLUMN ${col}`);}catch(e){/* coluna ja existe */}}
 try{await db.run("UPDATE items SET is_special=1 WHERE lower(name) IN ('estrogonofe de frango','nordestina')");}catch(e){}
 try{await db.run("UPDATE items SET special_price=900 WHERE special_price IS NULL");}catch(e){}
 if(!(await db.get("SELECT id FROM settings WHERE id=1")))
  await db.run("INSERT INTO settings(id,data) VALUES(1,?)",[JSON.stringify(DEFAULT_SETTINGS)]);
 if(!(await db.get("SELECT id FROM items LIMIT 1"))){
  let i=0;
  for(const it of SEED_ITEMS)
   await db.run(`INSERT INTO items(name,description,category,kind,price_p,price_m,price_g,price_gg,price_single,allow_borda,allow_extras,is_special,special_price,available,sort_order) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,900,1,?)`,
    [it[0],it[1],it[2],it[3],it[4],it[5],it[6],it[7],it[8],it[9],it[10],it[11]||0,i++]);
 }
 /* Migração única para o cardápio real (menuVersion 2), sem duplicar e sem
    apagar cadastros do Arthur: atualiza só o que ainda está como veio de
    fábrica; o que ele editou/criou (foto, preço, texto, logo, taxas etc.) fica. */
 const sRow=await db.get("SELECT data FROM settings WHERE id=1");
 const sData=sRow?JSON.parse(sRow.data):{};
 if((sData.menuVersion||0)<2){
  const next=Object.assign({},DEFAULT_SETTINGS,sData);
  if(next.feeFloriano===500)next.feeFloriano=700;
  if(next.feeBarao===800)next.feeBarao=900;
  if(!next.whatsapp)next.whatsapp="5589994133774";
  if(!next.phone2)next.phone2="5589994680095";
  if(!next.paymentText)next.paymentText=DEFAULT_SETTINGS.paymentText;
  if(!next.footerText||next.footerText===OLD_FOOTER)next.footerText=DEFAULT_FOOTER;
  next.menuVersion=2;
  await db.run("UPDATE settings SET data=? WHERE id=1",[JSON.stringify(next)]);
  const rows=await db.all("SELECT * FROM items ORDER BY sort_order,id");
  const byNorm={};for(const r of rows)byNorm[normName(r.name)]=r;
  const realNorms=new Set(SEED_ITEMS.map(it=>normName(it[0])));
  let order=0;
  for(const it of SEED_ITEMS){
   const key=normName(it[0]);
   let r=byNorm[key];
   if(!r&&key==="strogonoff de frango")r=byNorm["estrogonofe de frango"];
   if(!r){
    await db.run(`INSERT INTO items(name,description,category,kind,price_p,price_m,price_g,price_gg,price_single,allow_borda,allow_extras,is_special,special_price,available,sort_order) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,900,1,?)`,
     [it[0],it[1],it[2],it[3],it[4],it[5],it[6],it[7],it[8],it[9],it[10],it[11]||0,order]);
   }else{
    const old=OLD_SEED[normName(r.name)];
    const untouchedDesc=!r.description||(old&&r.description===old[0]);
    const price=(cur,oldV,real)=>cur==null||(old&&cur===oldV)?real:cur;
    await db.run("UPDATE items SET name=?,description=?,category=?,price_p=?,price_m=?,price_g=?,price_gg=?,is_special=?,special_price=?,sort_order=? WHERE id=?",
     [it[0],untouchedDesc?it[1]:r.description,(old||!r.category)?it[2]:r.category,
      price(r.price_p,old&&old[1],it[4]),price(r.price_m,old&&old[2],it[5]),
      price(r.price_g,old&&old[3],it[6]),r.price_gg==null?it[7]:r.price_gg,
      it[11]?1:(r.is_special?1:0),it[11]?900:(r.special_price==null?900:r.special_price),order,r.id]);
   }
   order++;
  }
  /* Remove só os fictícios intocados que não estão no cardápio real. */
  for(const r of rows){
   const key=normName(r.name);
   if(realNorms.has(key)||key==="estrogonofe de frango")continue;
   const old=OLD_SEED[key],oldS=OLD_SINGLE[key];
   const untouched=!r.photo&&r.promo_p==null&&r.promo_m==null&&r.promo_g==null&&r.promo_gg==null&&r.promo_single==null&&
    ((old&&r.description===old[0]&&r.price_p===old[1]&&r.price_m===old[2]&&r.price_g===old[3])||
     (oldS&&r.description===oldS[0]&&r.price_single===oldS[1]));
   if(untouched)await db.run("DELETE FROM items WHERE id=?",[r.id]);
   else await db.run("UPDATE items SET sort_order=? WHERE id=?",[100+(r.sort_order||0),r.id]);
  }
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
const dateOrNull=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v||""))?String(v):null;
const weekdaysCsv=v=>[...new Set((Array.isArray(v)?v:String(v||"").split(",")).filter(x=>x!==""&&x!==null&&x!==undefined).map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<=6))].sort().join(",");
async function menuData(){
 const s=await db.get("SELECT data FROM settings WHERE id=1");
 const settings=Object.assign({},DEFAULT_SETTINGS,JSON.parse(s.data));
 const items=(await db.all("SELECT * FROM items ORDER BY sort_order,id")).map(r=>({
  id:r.id,name:r.name,description:r.description,category:r.category,kind:r.kind,
  priceP:r.price_p,priceM:r.price_m,priceG:r.price_g,priceGG:r.price_gg,priceSingle:r.price_single,
  promoP:r.promo_p,promoM:r.promo_m,promoG:r.promo_g,promoGG:r.promo_gg,promoSingle:r.promo_single,
  isSpecial:!!r.is_special,specialPrice:r.special_price==null?900:r.special_price,
  allowBorda:!!r.allow_borda,allowExtras:!!r.allow_extras,available:!!r.available,photo:r.photo,sortOrder:r.sort_order}));
 const extras=(await db.all("SELECT * FROM extras ORDER BY sort_order,id")).map(r=>({id:r.id,name:r.name,price:r.price,available:!!r.available}));
 const combos=(await db.all("SELECT * FROM combos ORDER BY sort_order,id")).map(r=>({id:r.id,name:r.name,description:r.description,price:r.price,available:!!r.available,photo:r.photo}));
 const novidades=(await db.all("SELECT * FROM novidades ORDER BY sort_order,id")).map(r=>({id:r.id,title:r.title,text:r.text,available:!!r.available}));
 const promocoes=(await db.all("SELECT * FROM promotions ORDER BY sort_order,id")).map(r=>({id:r.id,title:r.title,description:r.description,includes:r.includes,
  price:r.price,oldPrice:r.old_price,available:!!r.available,photo:r.photo,startsOn:r.starts_on,endsOn:r.ends_on,
  weekdays:String(r.weekdays||"").split(",").filter(x=>x!=="").map(Number).filter(n=>n>=0&&n<=6)}));
 return{settings,items,extras,combos,novidades,promocoes};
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
    phone2:body.phone2===undefined?(cur.phone2||""):String(body.phone2||"").replace(/\D/g,"").slice(0,15),
    paymentText:body.paymentText===undefined?(cur.paymentText||""):str(body.paymentText,200),
    footerText:str(body.footerText,600),novidadesText:str(body.novidadesText,600)});
   if(body.logo!==undefined){if(!photoOk(body.logo))return send(res,400,{error:"Imagem inválida ou grande demais."});next.logo=body.logo||null;}
   await db.run("UPDATE settings SET data=? WHERE id=1",[JSON.stringify(next)]);
   return send(res,200,{ok:true});}
  if(p==="/api/item"&&req.method==="POST"){
   if(!str(body.name,80))return send(res,400,{error:"Dê um nome ao item."});
   if(body.photo!==undefined&&!photoOk(body.photo))return send(res,400,{error:"Foto inválida ou grande demais."});
   const vals=[str(body.name,80),str(body.description,300),str(body.category,60)||"Cardápio",
    body.kind==="single"?"single":"pizza",intOrNull(body.priceP),intOrNull(body.priceM),intOrNull(body.priceG),intOrNull(body.priceGG),
    intOrNull(body.priceSingle),boolInt(body.isSpecial),intOrNull(body.specialPrice)??900,boolInt(body.allowBorda),boolInt(body.allowExtras),boolInt(body.available)];
   if(body.id){
    await db.run("UPDATE items SET name=?,description=?,category=?,kind=?,price_p=?,price_m=?,price_g=?,price_gg=?,price_single=?,is_special=?,special_price=?,allow_borda=?,allow_extras=?,available=? WHERE id=?",[...vals,body.id]);
    if(body.photo!==undefined)await db.run("UPDATE items SET photo=? WHERE id=?",[body.photo||null,body.id]);
   }else{
    const max=await db.get("SELECT MAX(sort_order) AS m FROM items");
    const r=await db.run(`INSERT INTO items(name,description,category,kind,price_p,price_m,price_g,price_gg,price_single,is_special,special_price,allow_borda,allow_extras,available,photo,sort_order) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)${db.ret}`,
     [...vals,body.photo||null,(max&&max.m!=null?max.m+1:0)]);
    return send(res,200,{ok:true,id:r.lastId});}
   return send(res,200,{ok:true});}
  if(p==="/api/item/delete"&&req.method==="POST"){await db.run("DELETE FROM items WHERE id=?",[body.id]);return send(res,200,{ok:true});}
  if(p==="/api/item/move"&&req.method==="POST"){await move("items",body.id,body.dir<0?-1:1);return send(res,200,{ok:true});}
  if(p==="/api/promo"&&req.method==="POST"){
   await db.run("UPDATE items SET promo_p=?,promo_m=?,promo_g=?,promo_gg=?,promo_single=? WHERE id=?",
    [intOrNull(body.promoP),intOrNull(body.promoM),intOrNull(body.promoG),intOrNull(body.promoGG),intOrNull(body.promoSingle),body.id]);
   return send(res,200,{ok:true});}
  const crud={
   extra:{table:"extras",cols:["name","price","available"],vals:b=>[str(b.name,80),intOrNull(b.price)??0,boolInt(b.available)]},
   combo:{table:"combos",cols:["name","description","price","available"],vals:b=>[str(b.name,80),str(b.description,300),intOrNull(b.price)??0,boolInt(b.available)],photo:true},
   promocao:{table:"promotions",cols:["title","description","includes","price","old_price","available","starts_on","ends_on","weekdays"],
    vals:b=>[str(b.title,100),str(b.description,400),str(b.includes,400),intOrNull(b.price)??0,intOrNull(b.oldPrice),boolInt(b.available),dateOrNull(b.startsOn),dateOrNull(b.endsOn),weekdaysCsv(b.weekdays)],photo:true},
   novidade:{table:"novidades",cols:["title","text","available"],vals:b=>[str(b.title,100),str(b.text,600),boolInt(b.available)]}};
  for(const[key,cfg]of Object.entries(crud)){
   if(p===`/api/${key}`&&req.method==="POST"){
    const vals=cfg.vals(body);
    if(!vals[0])return send(res,400,{error:"Preencha o nome/título."});
    if(key==="promocao"){
     if(!(vals[3]>0))return send(res,400,{error:"Informe o valor da promoção."});
     if(vals[6]&&vals[7]&&vals[7]<vals[6])return send(res,400,{error:"A data final da promoção é antes da data inicial."});
    }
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
