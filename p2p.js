/* ออนไลน์แบบเพื่อนต่อตรงกัน (WebRTC ผ่าน PeerJS) — ไม่ใช้ Firebase ไม่ต้องมีเซิร์ฟเวอร์ของตัวเอง
   เจ้าของห้อง (host) เก็บข้อมูลห้องไว้ในเบราว์เซอร์ตัวเอง คนอื่นต่อเข้ามาด้วยรหัสห้อง
   ไฟล์นี้ทำตัวเหมือนฐานข้อมูลเล็กๆ (doc/collection/onSnapshot) เพื่อให้ game.js ใช้ได้เหมือนเดิม */
(function(){
const PREFIX='scbgame-',SAVE='scb-host-save';
let peer=null,hosting=null,joined=null,conns=[],hostConn=null;
const store=new Map(),docL=new Set(),colL=new Set();
const clone=x=>JSON.parse(JSON.stringify(x));
const parent=p=>p.slice(0,p.lastIndexOf('/'));
const kids=col=>[...store.keys()].filter(k=>k.startsWith(col+'/')&&k.indexOf('/',col.length+1)<0);
const snapDoc=p=>({id:p.split('/').pop(),exists:store.has(p),data:()=>store.has(p)?clone(store.get(p)):undefined});
const snapCol=c=>{const docs=kids(c).map(k=>snapDoc(k));return {docs,size:docs.length,empty:!docs.length}};
let saveT=null;
function save(){if(!hosting)return;clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(SAVE,JSON.stringify({code:hosting,at:Date.now(),store:[...store]}))}catch(e){}},300)}
function notify(path){for(const l of [...docL])if(l.path===path)l.cb(snapDoc(path));const c=parent(path);for(const l of [...colL])if(l.path===c)l.cb(snapCol(c))}
function apply(op){
  if(op.k==='set')store.set(op.p,clone(op.d));
  else if(op.k==='upd'){if(store.has(op.p))store.set(op.p,Object.assign({},store.get(op.p),clone(op.d)))}
  else if(op.k==='del'){store.delete(op.p);for(const k of kids(op.p))store.delete(k)}
  notify(op.p);save()}
function emit(op,except){
  if(hosting){for(const c of conns)if(c!==except&&c.open)c.send({t:'op',op})}
  else if(hostConn&&hostConn.open)hostConn.send({t:'op',op})}
function run(op){apply(op);emit(op);return Promise.resolve()}
const docRef=path=>({
  get:()=>Promise.resolve(snapDoc(path)),
  set:d=>run({k:'set',p:path,d}),
  update:d=>run({k:'upd',p:path,d}),
  delete:()=>run({k:'del',p:path}),
  onSnapshot:(cb)=>{const l={path,cb};docL.add(l);Promise.resolve().then(()=>docL.has(l)&&cb(snapDoc(path)));return()=>docL.delete(l)}});
const colRef=path=>({
  get:()=>Promise.resolve(snapCol(path)),
  onSnapshot:(cb)=>{const l={path,cb};colL.add(l);Promise.resolve().then(()=>colL.has(l)&&cb(snapCol(path)));return()=>colL.delete(l)},
  where(){return {limit(){return {onSnapshot:cb=>{Promise.resolve().then(()=>cb({docs:[],size:0}));return()=>{}}}}}}});
const db={doc:docRef,collection:colRef};

function closeAll(){
  try{conns.forEach(c=>c.close())}catch(e){}try{hostConn&&hostConn.close()}catch(e){}
  try{peer&&peer.destroy()}catch(e){}
  peer=null;hosting=null;joined=null;conns=[];hostConn=null}
function wait(ms,p){return new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('timeout')),ms);p.then(v=>{clearTimeout(t);res(v)},e=>{clearTimeout(t);rej(e)})})}
function newPeer(id){return new Promise((res,rej)=>{
  if(typeof Peer==='undefined')return rej(new Error('nopeerjs'));
  const p=id?new Peer(id):new Peer();
  p.on('open',()=>res(p));p.on('error',e=>rej(e))})}

async function host(code,restore){
  closeAll();store.clear();
  let p;try{p=await wait(10000,newPeer(PREFIX+code))}catch(e){closeAll();throw e}
  peer=p;hosting=code;
  if(restore){try{const sv=JSON.parse(localStorage.getItem(SAVE)||'null');if(sv&&sv.code===code){for(const [k,v] of sv.store)store.set(k,v)}}catch(e){}}
  p.on('error',e=>console.warn('peer',e));
  p.on('connection',c=>{
    c.on('open',()=>{conns.push(c);c.send({t:'snap',store:[...store]})});
    c.on('data',m=>{if(m&&m.t==='op'){apply(m.op);emit(m.op,c)}});
    c.on('close',()=>{conns=conns.filter(x=>x!==c)});c.on('error',()=>{})});
  p.on('disconnected',()=>{try{p.reconnect()}catch(e){}});
  return true}

async function join(code){
  closeAll();store.clear();
  let p;try{p=await wait(10000,newPeer())}catch(e){closeAll();throw e}
  peer=p;joined=code;
  await wait(12000,new Promise((res,rej)=>{
    p.on('error',e=>rej(e));
    const c=p.connect(PREFIX+code,{reliable:true,serialization:'json'});
    c.on('error',e=>rej(e));
    c.on('data',m=>{
      if(m.t==='snap'){store.clear();for(const [k,v] of m.store)store.set(k,v);hostConn=c;res()}
      else if(m.t==='op')apply(m.op)});
    c.on('close',()=>{if(joined===code){const room='rooms/'+code;apply({k:'del',p:room});joined=null}});
  })).catch(e=>{closeAll();throw e});
  p.on('error',e=>console.warn('peer',e));
  return true}

function leave(){closeAll()}
function savedHost(){try{const sv=JSON.parse(localStorage.getItem(SAVE)||'null');return sv&&Date.now()-sv.at<6*3600e3?sv.code:null}catch(e){return null}}
window.P2P={db,host,join,leave,savedHost,isHost:c=>hosting===c};
})();
